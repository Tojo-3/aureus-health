// Suivi : séances, charges suggérées, pesées, nutrition, recalage calorique.
import { db, getKV, setKV, type SessionLog, type SetLog } from './db'
import type { Exercise } from '../engine/exercises'
import type { Prescription } from '../engine/program'
import type { L } from '../engine/questions'

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (key: string, n: number) => { const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() + n); return dayKey(d) }
const daysBetween = (a: string, b: string) => Math.round((new Date(b + 'T12:00:00').getTime() - new Date(a + 'T12:00:00').getTime()) / 86400000)
const l = (fr: string, en: string): L => ({ fr, en })

export const loadable = (e: Exercise) => e.eq.some((q) => ['barbell', 'db', 'machine', 'cable', 'kb'].includes(q))

// Dernière performance enregistrée sur un exercice
export async function lastPerf(exId: string): Promise<{ date: string; sets: SetLog[] } | null> {
  const logs = await db.sessions.orderBy('date').reverse().limit(60).toArray()
  for (const g of logs) {
    const sets = g.sets.filter((x) => x.exId === exId)
    if (sets.length) return { date: g.date, sets }
  }
  return null
}

// Double progression : charge et objectif proposés pour la prochaine séance
export function suggest(e: Exercise, x: Prescription, last: { sets: SetLog[] } | null): { kg?: number; note: L } {
  if (!x.reps) {
    if (x.seconds && last?.sets.length && last.sets.every((s) => (s.sec ?? 0) >= (x.seconds ?? 0))) return { note: l('Objectif tenu la dernière fois : +5 à 10 s.', 'Target held last time: +5–10 s.') }
    return { note: l('', '') }
  }
  const [lo, hi] = x.reps
  if (!last || !last.sets.length) return { note: loadable(e) ? l('Première fois : choisis une charge où il te reste 1 à 3 reps en fin de série.', 'First time: pick a load that leaves 1–3 reps in the tank.') : l('', '') }
  const kgs = last.sets.map((s) => s.kg ?? 0)
  const kg = Math.max(...kgs) || undefined
  const top = last.sets.length >= x.sets && last.sets.every((s) => (s.reps ?? 0) >= hi)
  const low = last.sets.some((s) => (s.reps ?? 0) < lo)
  if (!loadable(e)) {
    if (top) return { note: l(`Haut de fourchette atteint : passe à une variante plus dure ou vise ${hi + 2} reps.`, `Top of range reached: move to a harder variant or aim for ${hi + 2} reps.`) }
    return { note: l('Vise +1 rep sur au moins une série.', 'Aim for +1 rep on at least one set.') }
  }
  if (top && kg) {
    const inc = e.kind === 'iso' ? 1 : e.eq.includes('db') ? 2 : 2.5
    return { kg: kg + inc, note: l(`Haut de fourchette atteint sur toutes les séries : +${inc} kg.`, `Top of range on every set: +${inc} kg.`) }
  }
  if (low) return { kg, note: l('Garde la même charge et vise le bas de la fourchette sur chaque série.', 'Keep the same load and hit the bottom of the range on every set.') }
  return { kg, note: l('Même charge : vise +1 rep sur au moins une série.', 'Same load: aim for +1 rep on at least one set.') }
}

// ——— Brouillon de séance (survit à la fermeture de l'app)
export interface Draft { sessionId: string; date: string; startedAt: number; entries: Record<string, { kg?: number; reps?: number; sec?: number; min?: number; done?: boolean }> }
export const getDraft = () => getKV<Draft>('workoutDraft')
export const saveDraft = (d: Draft | null) => (d ? setKV('workoutDraft', d) : db.kv.delete('workoutDraft'))

export async function finishWorkout(d: Draft, title: string) {
  const sets: SetLog[] = Object.entries(d.entries).filter(([, v]) => v.done).map(([k, v]) => {
    const [exId, set] = k.split('#')
    return { exId, set: Number(set), reps: v.reps, kg: v.kg, sec: v.sec, min: v.min }
  })
  const log: SessionLog = { date: d.date, programId: d.sessionId, title, minutes: Math.round((Date.now() - d.startedAt) / 60000), sets }
  await db.sessions.add(log)
  await saveDraft(null)
  return log
}

// ——— Pesées et tendance
export async function weights(days = 120) {
  const from = addDays(dayKey(), -days)
  return (await db.measures.where('date').aboveOrEqual(from).toArray()).filter((m) => m.weightKg).sort((a, b) => a.date.localeCompare(b.date))
}
export function slopeKgPerWeek(pts: { date: string; weightKg?: number }[]): number | null {
  if (pts.length < 4) return null
  const x0 = pts[0].date
  const xs = pts.map((p) => daysBetween(x0, p.date)), ys = pts.map((p) => p.weightKg as number)
  if (xs[xs.length - 1] - xs[0] < 10) return null
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length
  const num = xs.reduce((t, x, i) => t + (x - mx) * (ys[i] - my), 0), den = xs.reduce((t, x) => t + (x - mx) ** 2, 0)
  return den ? (num / den) * 7 : null
}
export function avgLast(pts: { date: string; weightKg?: number }[], n = 7): number | null {
  const last = pts.slice(-n)
  return last.length ? Math.round((last.reduce((t, p) => t + (p.weightKg as number), 0) / last.length) * 10) / 10 : null
}

// ——— Recalage calorique toutes les 2 semaines
export interface CalAdjust { kcal: number; at: string; lastMsg?: L }
export type Metabolism = 'fast' | 'normal' | 'slow'

export async function recalibrate(startISO: string, targetKgWk: number, formulaTdee: number): Promise<{ adj: CalAdjust; daysLeft: number }> {
  const today = dayKey()
  const adj = (await getKV<CalAdjust>('calAdjust')) ?? { kcal: 0, at: dayKey(new Date(startISO)) }
  const since = daysBetween(adj.at, today)
  if (since < 14) return { adj, daysLeft: 14 - since }
  const from = addDays(today, -14)
  const pts = (await weights(14)).filter((p) => p.date >= from)
  const slope = slopeKgPerWeek(pts)
  if (slope === null) {
    const next = { ...adj, lastMsg: l('Pas assez de pesées pour recaler (au moins 4 sur 10 jours). Pèse-toi le matin, à jeun.', 'Not enough weigh-ins to recalibrate (at least 4 over 10 days). Weigh yourself in the morning, fasted.') }
    await setKV('calAdjust', next); return { adj: next, daysLeft: 0 }
  }
  const diff = targetKgWk - slope
  const delta = Math.abs(diff) < 0.1 ? 0 : Math.max(-200, Math.min(200, Math.round((diff * 1100) / 50) * 50))
  // Métabolisme observé : apport moyen − variation de poids
  const meals = await db.meals.where('date').aboveOrEqual(from).toArray()
  const days = new Set(meals.map((m) => m.date)).size
  if (days >= 10) {
    const intake = meals.reduce((t, m) => t + m.kcal, 0) / days
    const observed = intake - slope * 1100
    const ratio = observed / formulaTdee
    await setKV('metabolism', ratio > 1.07 ? 'fast' : ratio < 0.93 ? 'slow' : 'normal')
  }
  const s = Math.round(slope * 100) / 100
  const msg = delta === 0
    ? l(`Tendance ${s > 0 ? '+' : ''}${s} kg/sem., conforme à l’objectif : calories inchangées.`, `Trend ${s > 0 ? '+' : ''}${s} kg/wk, on target: calories unchanged.`)
    : l(`Tendance ${s > 0 ? '+' : ''}${s} kg/sem. pour un objectif de ${targetKgWk > 0 ? '+' : ''}${targetKgWk} : ${delta > 0 ? '+' : ''}${delta} kcal/jour.`, `Trend ${s > 0 ? '+' : ''}${s} kg/wk vs target ${targetKgWk > 0 ? '+' : ''}${targetKgWk}: ${delta > 0 ? '+' : ''}${delta} kcal/day.`)
  const next: CalAdjust = { kcal: adj.kcal + delta, at: today, lastMsg: msg }
  await setKV('calAdjust', next)
  return { adj: next, daysLeft: 14 }
}

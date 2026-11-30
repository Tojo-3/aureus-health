// Options proposées à la fin du test : rythme (min/moyen/max), délai (rapide/moyen/doux),
// nutrition de départ et aperçu de l'entretien. Règles : docs/design.md.
import type { Level, Profile } from './profile'

export type Tier = 'min' | 'avg' | 'max'
export type Pace = 'fast' | 'mid' | 'slow'

export interface Rhythm { tier: Tier; days: number; minutes: number; exercises: number; setsPerMuscle: number }
export interface Timeline { pace: Pace; weeks: number; kgPerWeek: number | null; targetKg: number | null; kind: 'loss' | 'gain' | 'cycle' }
export interface Nutrition { kcal: number; tdee: number; adjustPct: number; protein: number; fat: number; carbs: number; activity: number }
export interface Maintenance { setsPerMuscle: number; sessions: [number, number, number]; skillSessions: number; kcal: number }

const VOLUME: Record<Level, [number, number]> = { DEB: [6, 12], INT: [10, 18], AVA: [12, 22] }
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

export function volumeRange(p: Profile): [number, number] {
  let [start, cap] = VOLUME[p.level]
  if (p.recovery === 'R3') cap = Math.round(cap * 0.75)
  if (p.age >= 45) cap = Math.round(cap * 0.85)
  return [start, Math.max(start, cap)]
}

export function rhythmOptions(p: Profile): Rhythm[] {
  let capDays = p.daysMax
  if (p.recovery === 'R3') capDays = Math.min(capDays, 4)
  if (p.age >= 45) capDays = Math.min(capDays, 5)
  if (p.safety) capDays = Math.min(capDays, 3)
  const minDays = capDays >= 5 ? 3 : 2
  const days: Record<Tier, number> = { min: Math.min(minDays, capDays), avg: Math.round((Math.min(minDays, capDays) + capDays) / 2), max: capDays }
  const M = p.minutesMax
  const minutes: Record<Tier, number> = { min: Math.min(M, 45), avg: Math.min(M, 60), max: M }
  const [lo, hi] = volumeRange(p)
  const sets: Record<Tier, number> = { min: lo, avg: Math.round((lo + hi) / 2), max: hi }
  const out: Rhythm[] = (['min', 'avg', 'max'] as Tier[]).map((tier) => ({
    tier, days: days[tier], minutes: minutes[tier],
    exercises: clamp(Math.round(minutes[tier] / 9), 4, 8),
    setsPerMuscle: p.phase === 'SEC' ? Math.min(sets[tier], Math.round((lo + hi) / 2)) : sets[tier],
  }))
  // Retire les doublons (ex. disponibilité de 2 jours / 30 min)
  return out.filter((r, i) => out.findIndex((x) => x.days === r.days && x.minutes === r.minutes && x.setsPerMuscle === r.setsPerMuscle) === i)
}

const K: Record<Tier, number> = { max: 1, avg: 1.15, min: 1.35 }

// Poids cible : saisi, sinon déduit d'un taux de gras visé (masse maigre constante).
export function targetWeight(p: Profile): number | null {
  const t = p.answers.target as Record<string, unknown> | undefined
  const tw = t && typeof t === 'object' ? t.weightKg : undefined
  if (typeof tw === 'number') return tw
  const off = p.sex === 'F' ? 8 : 0
  let bf: number | null = null
  if (p.phase === 'SEC') bf = Math.min(p.bodyFat - 3, 12 + off)
  else if (p.phase === 'RECOMP') bf = Math.max(p.bodyFat - 4, 13 + off)
  if (bf === null || bf >= p.bodyFat) return null
  return Math.round((p.lbm / (1 - bf / 100)) * 10) / 10
}

export function timelineOptions(p: Profile, rhythm: Tier): Timeline[] {
  const target = targetWeight(p)
  const w = p.weightKg
  const k = K[rhythm]
  if (target !== null && target < w - 0.5) {
    const lean = p.comp === 'G1' || p.comp === 'G2'
    const rates: Record<Pace, number> = lean ? { fast: 0.007, mid: 0.005, slow: 0.0035 } : { fast: 0.01, mid: 0.0075, slow: 0.005 }
    const paces: Pace[] = p.recovery === 'R3' || p.safety ? ['mid', 'slow'] : ['fast', 'mid', 'slow']
    return paces.map((pace) => {
      const kg = w * rates[pace]
      return { pace, kind: 'loss', kgPerWeek: Math.round(kg * 100) / 100, targetKg: target, weeks: Math.ceil(((w - target) / kg) * k) }
    })
  }
  if (p.phase === 'MASSE' || (target !== null && target > w + 0.5)) {
    const monthly: Record<Level, [number, number, number]> = { DEB: [0.015, 0.0125, 0.01], INT: [0.01, 0.0075, 0.005], AVA: [0.005, 0.004, 0.0025] }
    const [f, m, s] = monthly[p.level]
    const rates: Partial<Record<Pace, number>> = p.level === 'AVA' ? { mid: m, slow: s } : { fast: f, mid: m, slow: s }
    const goalKg = target ?? Math.round(w * 1.05 * 10) / 10
    return (Object.entries(rates) as [Pace, number][]).map(([pace, r]) => {
      const kg = (w * r) / 4.33
      return { pace, kind: 'gain', kgPerWeek: Math.round(kg * 100) / 100, targetKg: goalKg, weeks: Math.ceil(((goalKg - w) / kg) * k) }
    })
  }
  return ([['fast', 8], ['mid', 12], ['slow', 16]] as [Pace, number][]).map(([pace, weeks]) => ({ pace, kind: 'cycle', weeks, kgPerWeek: null, targetKg: null }))
}

export function nutrition(p: Profile, days: number): Nutrition {
  const base = { SED: 1.2, MIX: 1.35, ACT: 1.5 }[p.daily] + (p.answers.steps === 'physical' ? 0.1 : 0)
  const activity = Math.round(clamp(base + days * 0.05, 1.3, 1.85) * 100) / 100
  const tdee = Math.round((p.bmr * activity) / 10) * 10
  let adjust = 0
  if (p.phase === 'SEC') adjust = p.comp === 'G1' || p.comp === 'G2' ? -15 : p.comp === 'G3' ? -20 : -25
  else if (p.phase === 'RECOMP') adjust = p.comp === 'G1' || p.comp === 'G2' ? 0 : p.comp === 'G3' ? -5 : -10
  else if (p.phase === 'MASSE') adjust = { DEB: 10, INT: 7, AVA: 5 }[p.level]
  if (adjust < 0 && (p.recovery === 'R3' || p.signals.includes('stress'))) adjust += 5
  const kcal = Math.round((tdee * (1 + adjust / 100)) / 10) * 10
  const ref = p.comp === 'G4' || p.comp === 'G5' ? p.lbm / (1 - (p.sex === 'F' ? 0.25 : 0.17)) : p.weightKg
  const protein = Math.round(ref * (p.phase === 'SEC' ? 2.3 : 1.8))
  const fat = Math.round(Math.max((kcal * 0.25) / 9, p.weightKg * 0.6))
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4))
  return { kcal, tdee, adjustPct: adjust, protein, fat, carbs, activity }
}

export function maintenance(p: Profile, r: Rhythm): Maintenance {
  const min = p.age >= 45 ? 6 : 4
  const n = nutrition(p, 2)
  return { setsPerMuscle: Math.max(min, Math.round(r.setsPerMuscle / 3)), sessions: [2, 2, 3], skillSessions: p.skills.length ? 1 : 0, kcal: n.tdee }
}

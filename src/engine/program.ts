// Générateur de programme déterministe : profil + rythme choisi → semaine type, blocs, routines.
// Règles : docs/design.md (« Règles d'entraînement », « Compétences », « Programme d'entretien », « Routines du quotidien »).
import { EXERCISES, EX_BY_ID, type Eq, type Exercise, type Muscle, type Slot } from './exercises'
import type { Profile } from './profile'
import type { Rhythm } from './plan'
import { maintenance } from './plan'
import type { L } from './questions'

export type Block = 'warmup' | 'skill' | 'main' | 'finisher' | 'mobility'
export interface Prescription {
  exId: string
  block: Block
  sets: number
  reps?: [number, number]
  seconds?: number
  minutes?: number
  meters?: number
  restSec: number
  effort: 'rir13' | 'rir12' | 'rir02' | 'speed' | 'easy' | 'hard' | 'none'
}
export interface Session { id: string; title: L; kind: 'strength' | 'cardio'; items: Prescription[]; estMin: number }
export interface Routine { id: string; title: L; when: L; minutes: number; items: Prescription[] }
export interface Program {
  mode: 'progression' | 'maintenance'
  split: L
  sessions: Session[]
  schedule: (string | null)[] // lundi → dimanche : id de séance ou null
  blockWeeks: number
  rules: L[]
  routines: Routine[]
}

const l = (fr: string, en: string): L => ({ fr, en })
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

// ——— Matériel disponible
export function equipment(p: Profile): Set<Eq> {
  const a = Array.isArray(p.answers.equipment) ? (p.answers.equipment as string[]) : []
  const s = new Set<Eq>(['none', 'box'])
  if (a.includes('gym')) ['db', 'bar', 'band', 'barbell', 'bench', 'cable', 'machine', 'kb', 'cardio'].forEach((e) => s.add(e as Eq))
  if (a.includes('dumbbells')) s.add('db')
  if (a.includes('pullup')) s.add('bar')
  if (a.includes('bands')) s.add('band')
  if (a.includes('outdoor')) { s.add('bar'); s.add('outdoor') }
  if (a.includes('pool')) s.add('pool')
  return s
}

// ——— Choix d'un exercice pour un créneau
interface Ctx { p: Profile; eq: Set<Eq>; used: Map<string, number>; knows: string[]; short?: boolean }

function score(e: Exercise, c: Ctx): number {
  const { p } = c
  if (!e.eq.every((q) => c.eq.has(q))) return -Infinity
  const hurt = (e.stress ?? []).filter((j) => p.limits.includes(j))
  if (hurt.length && p.painEffort) return -Infinity
  if (p.safety && (e.kind === 'power' || e.lvl === 3)) return -Infinity
  let s = 0
  s += p.level === 'DEB' ? (e.lvl === 1 ? 2 : e.lvl === 2 ? -1 : -10) : p.level === 'INT' ? (e.lvl === 3 ? -3 : 1) : (e.lvl >= 2 ? 1 : 0)
  s -= hurt.length * 4
  if (p.place === 'SALLE' && e.eq.some((q) => ['barbell', 'machine', 'cable', 'db'].includes(q))) s += 1
  if (p.place === 'SALLE' && e.kind === 'heavy') s += 0.75
  if (p.goal === 'ESTH' && (e.kind === 'iso' || e.eq.includes('machine') || e.eq.includes('cable'))) s += 0.5
  if (c.knows.includes('weights') && e.eq.includes('barbell')) s += 0.5
  if ((c.knows.includes('bodyweight') || c.knows.includes('parkour')) && e.eq.every((q) => ['none', 'box', 'bar', 'outdoor'].includes(q))) s += 0.5
  s -= (c.used.get(e.id) ?? 0) * 3
  return s
}

const FALLBACK: Partial<Record<Slot, Slot>> = { vpull: 'hpull', hpull: 'vpull', side_delt: 'vpush', chest_iso: 'hpush', rear_delt: 'hpull', quad_iso: 'squat', ham_iso: 'hinge' }

function pick(slot: Slot, c: Ctx, rot = 0, filter?: (e: Exercise) => boolean, fallback = true): Exercise | null {
  const ranked = EXERCISES.filter((e) => e.slot === slot && (!filter || filter(e)))
    .map((e) => ({ e, s: score(e, c) })).filter((x) => x.s > -Infinity).sort((a, b) => b.s - a.s)
  if (!ranked.length) return fallback && FALLBACK[slot] ? pick(FALLBACK[slot] as Slot, c, rot, filter, false) : null
  const top = ranked.filter((x) => x.s >= ranked[0].s - 0.75).slice(0, 3)
  const e = top[rot % top.length].e
  c.used.set(e.id, (c.used.get(e.id) ?? 0) + 1)
  return e
}

// ——— Prescriptions
function prescribe(e: Exercise, p: Profile, sets: number, block: Block): Prescription {
  const base = { exId: e.id, block, sets }
  const esth = p.goal === 'ESTH'
  if (e.unit === 'min') return { ...base, sets: 1, minutes: 20, restSec: 0, effort: 'easy' }
  if (e.unit === 'm') return { ...base, meters: e.slot === 'sprint' ? 30 : 20, restSec: e.slot === 'sprint' ? 150 : 60, effort: e.kind === 'power' ? 'speed' : 'none' }
  if (e.kind === 'hold' || e.unit === 'sec') {
    const sec = e.kind === 'mob' ? 40 : p.level === 'DEB' ? 25 : p.level === 'INT' ? 40 : 50
    return { ...base, seconds: e.slot === 'tendon' ? 45 : sec, restSec: e.kind === 'mob' ? 0 : 60, effort: 'none' }
  }
  if (e.kind === 'mob') return { ...base, sets: 2, reps: [6, 10], restSec: 0, effort: 'none' }
  if (e.kind === 'power') return { ...base, reps: e.slot === 'power' && e.id === 'pogo-hops' ? [15, 20] : [3, 5], restSec: 150, effort: 'speed' }
  if (e.kind === 'skill') return { ...base, reps: [3, 6], restSec: 90, effort: 'none' }
  const f = p.fiber
  if (e.kind === 'heavy') {
    const reps: [number, number] = esth ? [8, 10] : p.level === 'DEB' ? [8, 10] : f === 'RAP' ? [4, 6] : f === 'LENT' ? [8, 10] : [6, 8]
    return { ...base, reps, restSec: esth ? 120 : reps[0] <= 6 ? 180 : 150, effort: 'rir13' }
  }
  if (e.kind === 'mod') {
    const reps: [number, number] = esth ? [10, 12] : f === 'RAP' ? [6, 10] : f === 'LENT' ? [12, 15] : [8, 12]
    return { ...base, reps, restSec: 105, effort: 'rir12' }
  }
  const reps: [number, number] = esth ? [12, 15] : f === 'RAP' ? [8, 12] : f === 'LENT' ? [15, 20] : [10, 15]
  return { ...base, reps, restSec: esth ? 90 : 75, effort: 'rir02' }
}

function itemMinutes(x: Prescription): number {
  if (x.minutes) return x.minutes
  const work = x.seconds ?? (x.meters ? 15 : x.reps ? x.reps[1] * 3.5 : 40)
  const uni = EX_BY_ID[x.exId]?.uni ? 2 : 1
  return (x.sets * (work * uni + x.restSec) + 60) / 60
}

// ——— Modèles de séances
const SLOT_GROUP: Partial<Record<Slot, Muscle[]>> = {
  squat: ['quads'], hinge: ['hams', 'glutes'], lunge: ['quads', 'glutes'], hpush: ['chest'], vpush: ['shoulders'], hpull: ['back'], vpull: ['back'],
  chest_iso: ['chest'], side_delt: ['shoulders'], rear_delt: ['shoulders'], biceps: ['biceps'], triceps: ['triceps'],
  quad_iso: ['quads'], ham_iso: ['hams'], glute: ['glutes'], calf: ['calves'], core: ['core'],
}
type Tpl = { title: L; slots: Slot[] }
const T: Record<string, Tpl> = {
  fbA: { title: l('Full body A', 'Full body A'), slots: ['squat', 'hpush', 'hpull', 'hinge', 'side_delt', 'core', 'biceps', 'calf'] },
  fbB: { title: l('Full body B', 'Full body B'), slots: ['hinge', 'vpush', 'vpull', 'lunge', 'triceps', 'core', 'rear_delt', 'glute'] },
  fbC: { title: l('Full body C', 'Full body C'), slots: ['lunge', 'hpush', 'vpull', 'glute', 'biceps', 'triceps', 'side_delt', 'core'] },
  upper: { title: l('Haut du corps', 'Upper body'), slots: ['hpush', 'hpull', 'vpush', 'vpull', 'side_delt', 'biceps', 'triceps', 'rear_delt'] },
  lower: { title: l('Bas du corps', 'Lower body'), slots: ['squat', 'hinge', 'lunge', 'ham_iso', 'quad_iso', 'calf', 'core', 'glute'] },
  push: { title: l('Poussée', 'Push'), slots: ['hpush', 'vpush', 'hpush', 'chest_iso', 'side_delt', 'triceps', 'triceps', 'side_delt'] },
  pull: { title: l('Tirage', 'Pull'), slots: ['vpull', 'hpull', 'hpull', 'rear_delt', 'biceps', 'biceps', 'core', 'rear_delt'] },
  legs: { title: l('Jambes', 'Legs'), slots: ['squat', 'hinge', 'lunge', 'ham_iso', 'quad_iso', 'glute', 'calf', 'core'] },
}
const SPLITS: Record<number, { name: L; tpl: string[] }> = {
  1: { name: l('Full body', 'Full body'), tpl: ['fbA'] },
  2: { name: l('Full body A / B', 'Full body A / B'), tpl: ['fbA', 'fbB'] },
  3: { name: l('Full body A / B / C', 'Full body A / B / C'), tpl: ['fbA', 'fbB', 'fbC'] },
  4: { name: l('Haut / Bas × 2', 'Upper / Lower × 2'), tpl: ['upper', 'lower', 'upper', 'lower'] },
  5: { name: l('Haut / Bas / Poussée / Tirage / Jambes', 'Upper / Lower / Push / Pull / Legs'), tpl: ['upper', 'lower', 'push', 'pull', 'legs'] },
  6: { name: l('Poussée / Tirage / Jambes × 2', 'Push / Pull / Legs × 2'), tpl: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] },
}
// Jours d'entraînement dans la semaine (0 = lundi)
const DAYS: Record<number, number[]> = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] }

const PRIO: Record<string, Muscle[]> = {
  shoulders: ['shoulders'], chest: ['chest'], back: ['back'], arms: ['biceps', 'triceps'], abs: ['core'], glutes: ['glutes'], legs: ['quads', 'hams'], calves: ['calves'],
}
const PRIO_SLOT: Record<string, Slot> = { shoulders: 'side_delt', chest: 'chest_iso', back: 'vpull', arms: 'biceps', abs: 'core', glutes: 'glute', legs: 'quad_iso', calves: 'calf' }

// ——— Blocs de compétences (avant ou après le travail principal)
function skillItems(p: Profile, c: Ctx, i: number): { pre: Prescription[]; post: Prescription[] } {
  const pre: Prescription[] = [], post: Prescription[] = []
  const add = (arr: Prescription[], id: string | null, sets: number, block: Block) => {
    const e = id ? EX_BY_ID[id] : null
    if (!e || score(e, c) === -Infinity || arr.some((x) => x.exId === id)) return false
    arr.push(prescribe(e, p, sets, block)); return true
  }
  const firstOk = (arr: Prescription[], ids: string[], sets: number, block: Block) => { for (const id of ids) if (add(arr, id, sets, block)) return }
  const rot = <T,>(xs: T[]) => [...xs.slice(i % xs.length), ...xs.slice(0, i % xs.length)]
  const sk = p.skills
  if (sk.includes('parkour')) {
    if (i === 0) firstOk(pre, ['roll'], 3, 'skill')
    firstOk(pre, rot(['drop-landing', 'precision-jump', 'broad-jump']).concat(['split-squat-iso']), 3, 'skill')
    firstOk(post, rot(['slow-calf-raise', 'tiptoe-hold', 'single-leg-balance']), 3, 'finisher')
    firstOk(post, i % 2 ? rot(['dead-hang', 'cat-hang', 'scap-pulls']) : rot(['wrist-pushup', 'quadrupedal']), 3, 'finisher')
  }
  if (sk.includes('speed')) {
    firstOk(pre, ['a-skips'], 2, 'skill')
    if (i % 2 === 0) firstOk(pre, ['sprint', 'broad-jump'], 4, 'skill')
    else firstOk(post, ['nordic-curl', 'slider-curl'], 3, 'finisher')
  }
  if (sk.includes('jump')) {
    firstOk(pre, rot(['box-jump', 'broad-jump', 'pogo-hops']).concat(['split-squat-iso']), 4, 'skill')
    firstOk(post, i % 2 ? ['spanish-squat', 'split-squat-iso'] : ['slow-calf-raise'], 3, 'finisher')
  }
  if (sk.includes('bone') && !pre.some((x) => EX_BY_ID[x.exId].kind === 'power')) firstOk(pre, ['jump-rope', 'pogo-hops'], 3, 'skill')
  if (sk.includes('grip')) firstOk(post, i % 2 ? ['farmer-walk', 'dead-hang'] : ['dead-hang', 'farmer-walk'], 3, 'finisher')
  if (sk.includes('mobility')) firstOk(post, rot(['pike-stretch', 'hip-90-90', 'worlds-greatest', 'split-stretch', 'bridge']), 2, 'mobility')
  return { pre: pre.slice(0, 2), post: post.slice(0, 3) }
}

function warmup(p: Profile, c: Ctx, lower: boolean): Prescription[] {
  const soft = p.age >= 45 || p.comp === 'G5' || p.limits.some((j) => j === 'knee' || j === 'ankle')
  const card = (soft ? ['bike', 'rower', 'walk'] : ['bike', 'rower', 'jump-rope', 'walk']).map((id) => EX_BY_ID[id]).find((e) => score(e, c) > -Infinity) ?? EX_BY_ID.walk
  const out: Prescription[] = [{ exId: card.id, block: 'warmup', sets: 1, minutes: c.short ? 3 : 5, restSec: 0, effort: 'easy' }]
  out.push({ exId: 'worlds-greatest', block: 'warmup', sets: 1, reps: [3, 5], restSec: 0, effort: 'none' })
  if (lower || p.mobilityFails.includes('mobSquat')) out.push({ exId: 'ankle-mob', block: 'warmup', sets: 1, reps: [8, 10], restSec: 0, effort: 'none' })
  else out.push({ exId: p.place === 'SALLE' || c.eq.has('band') ? 'band-pull-apart' : 'wall-slides', block: 'warmup', sets: 1, reps: [12, 15], restSec: 0, effort: 'none' })
  return out
}

// ——— Cardio de la semaine
function cardioSessions(p: Profile, c: Ctx): Session[] {
  const easyIds = p.painEffort && p.limits.some((j) => j === 'knee' || j === 'ankle')
    ? ['swim', 'bike', 'elliptical', 'arc-trainer', 'walk']
    : p.recovery === 'R3' || p.comp === 'G5' || p.age >= 45 || p.limits.some((j) => j === 'knee' || j === 'ankle') ? ['incline-walk', 'bike', 'swim', 'walk'] : ['easy-run', 'incline-walk', 'bike', 'walk']
  const easy = easyIds.map((id) => EX_BY_ID[id]).find((e) => score(e, c) > -Infinity) ?? EX_BY_ID.walk
  const mk = (id: string, e: Exercise, min: number, hard = false): Session => ({
    id, kind: 'cardio', title: hard ? l('Cardio fractionné', 'Interval cardio') : l('Cardio facile', 'Easy cardio'),
    items: [{ exId: e.id, block: 'main', sets: 1, minutes: min, restSec: 0, effort: hard ? 'hard' : 'easy' }], estMin: min,
  })
  const out: Session[] = []
  if (p.skills.includes('endurance')) {
    const second = c.eq.has('pool') ? EX_BY_ID.swim : easy
    out.push(mk('c0', easy, 35), mk('c1', second, 40))
    if (!p.safety && p.recovery !== 'R3') out.push(mk('c2', EX_BY_ID[c.eq.has('cardio') ? 'assault-bike' : 'intervals'], 20, true))
  } else if (['SEC', 'RECOMP', 'SANTE', 'ESTH'].includes(p.goal) || p.phase === 'SEC' || p.phase === 'RECOMP') {
    out.push(mk('c0', easy, 30), mk('c1', easy, 30))
  } else out.push(mk('c0', easy, 25))
  return out
}

// ——— Routines du quotidien
export function routines(p: Profile): Routine[] {
  const R = (exId: string, opt: Partial<Prescription> = {}): Prescription => ({ exId, block: 'mobility', sets: 1, restSec: 0, effort: 'none', ...opt })
  const out: Routine[] = []
  if (p.daily !== 'ACT') out.push({ id: 'breaks', title: l('Pauses actives', 'Active breaks'), when: l('Toutes les 30 min en position assise', 'Every 30 min of sitting'), minutes: 2,
    items: [R('active-break', { minutes: 2 }), R('high-knees', { seconds: 30 })] })
  if (p.daily === 'SED' || p.limits.includes('back') || p.limits.includes('neck'))
    out.push({ id: 'posture', title: l('Posture et dos', 'Posture and back'), when: l('8 min, 1 à 2 fois par jour', '8 min, 1–2 times a day'), minutes: 8,
      items: [R('cat-cow', { reps: [8, 10] }), R('thoracic-opener', { reps: [6, 8] }), R('chin-tuck', { reps: [10, 10] }), R('couch-stretch', { seconds: 40 }), R('wall-slides', { reps: [10, 12] }), R('side-plank', { seconds: 20 })] })
  if (p.signals.includes('swelling') || p.daily === 'SED')
    out.push({ id: 'circulation', title: l('Circulation', 'Circulation'), when: l('5 min matin et soir', '5 min morning and evening'), minutes: 5,
      items: [R('calf-pump', { reps: [20, 30] }), R('diaphragm-breath', { minutes: 2 }), R('legs-up', { minutes: 3 })] })
  if (p.mobilityFails.length) {
    const map: Record<string, string[]> = { mobToes: ['pike-stretch'], mobSquat: ['ankle-mob', 'hip-90-90'], mobOverhead: ['wall-slides', 'thoracic-opener'], mobRotation: ['thoracic-opener', 'worlds-greatest'] }
    const ids = [...new Set(p.mobilityFails.flatMap((f) => map[f] ?? []))].slice(0, 4)
    out.push({ id: 'mobility', title: l('Mobilité ciblée', 'Targeted mobility'), when: l('10 min, 3 à 5 fois par semaine', '10 min, 3–5 times a week'), minutes: 10,
      items: ids.map((id) => R(id, EX_BY_ID[id].unit === 'sec' ? { sets: 2, seconds: 40 } : { sets: 2, reps: [8, 10] })) })
  }
  if (p.skills.includes('parkour') || p.skills.includes('mobility'))
    out.push({ id: 'flex', title: l('Souplesse', 'Flexibility'), when: l('12 min, 3 fois par semaine, après l’effort', '12 min, 3 times a week, after training'), minutes: 12,
      items: [R('pike-stretch', { sets: 2, seconds: 45 }), R('split-stretch', { sets: 2, seconds: 45 }), R('bridge', { sets: 3, seconds: 15 }), R('hip-90-90', { sets: 2, reps: [6, 8] })] })
  if (p.recovery === 'R3' || p.signals.includes('stress'))
    out.push({ id: 'recovery', title: l('Récupération du soir', 'Evening recovery'), when: l('5 à 10 min avant le coucher', '5–10 min before bed'), minutes: 8,
      items: [R('diaphragm-breath', { minutes: 4 }), R('legs-up', { minutes: 3 })] })
  return out
}

// ——— Programme complet
export function buildProgram(p: Profile, r: Rhythm, mode: 'progression' | 'maintenance' = 'progression'): Program {
  const eq = equipment(p)
  const knows = [...(Array.isArray(p.answers.trainingTypes) ? (p.answers.trainingTypes as string[]) : [])]
  const c: Ctx = { p, eq, used: new Map(), knows, short: r.minutes <= 30 }
  const maint = mode === 'maintenance'
  const days = maint ? Math.min(r.days, 3) : r.days
  const split = SPLITS[clamp(days, 1, 6)]
  const nMain = maint ? 5 : Math.max(4, r.exercises - (p.skills.length ? 1 : 0))

  // Créneaux par séance (priorités et ESTH)
  const prios = p.priorities.filter((x) => PRIO_SLOT[x])
  const plans = split.tpl.map((k) => {
    let slots = T[k].slots.slice(0, nMain)
    const rest = T[k].slots.slice(nMain)
    const want = [...prios.map((x) => PRIO_SLOT[x]), ...(p.goal === 'ESTH' ? (['side_delt', 'rear_delt'] as Slot[]) : [])]
    for (const s of want) if (!slots.includes(s) && rest.includes(s)) slots = [...slots.slice(0, -1), s]
    return { tpl: T[k], slots }
  })

  // Séries par créneau : cible hebdomadaire / fréquence du groupe
  const target = maint ? maintenance(p, r).setsPerMuscle : r.setsPerMuscle
  const goal: Partial<Record<Muscle, number>> = {}
  const groups: Muscle[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hams', 'glutes', 'calves', 'core']
  for (const g of groups) goal[g] = ['biceps', 'triceps'].includes(g) ? target * 0.7 : ['calves', 'core'].includes(g) ? target * 0.6 : target
  for (const x of prios) for (const g of PRIO[x]) goal[g] = (goal[g] ?? target) + 3
  if (p.goal === 'ESTH') { for (const g of ['shoulders', 'back', 'chest', 'biceps', 'triceps'] as Muscle[]) goal[g] = (goal[g] ?? target) + 2; if (!prios.includes('legs')) { goal.quads = target - 2; goal.hams = target - 2 } }
  const freq: Partial<Record<Muscle, number>> = {}
  for (const pl of plans) for (const s of pl.slots) for (const g of SLOT_GROUP[s] ?? []) freq[g] = (freq[g] ?? 0) + 1
  const setsFor = (s: Slot) => {
    const gs = SLOT_GROUP[s] ?? []
    const v = gs.map((g) => (goal[g] ?? target) / (freq[g] ?? 1))
    return clamp(Math.round(v.length ? Math.max(...v) : 3), maint ? 1 : 2, maint ? 3 : 5)
  }

  const wantCount = (slots: Slot[]) => slots.filter((s) => prios.some((x) => PRIO_SLOT[x] === s) || (p.goal === 'ESTH' && (s === 'side_delt' || s === 'rear_delt'))).length
  const sessions: Session[] = plans.map((pl, i) => {
    const lower = pl.slots.filter((s) => ['squat', 'hinge', 'lunge'].includes(s)).length >= 2
    const skills = maint && i > 0 ? { pre: [], post: [] } : skillItems(p, c, i)
    const main: Prescription[] = []
    pl.slots.forEach((s, j) => {
      const e = pick(s, c, i + (j > 3 ? j : 0))
      if (e && !main.some((m) => m.exId === e.id)) main.push(prescribe(e, p, Math.min(setsFor(s), e.kind === 'heavy' ? 5 : 4), 'main'))
    })
    const items = [...warmup(p, c, lower), ...skills.pre, ...main, ...skills.post]
    // Respect de la durée : isolation d'abord, puis exercices en fin de liste, puis séries des finisseurs, puis séries des exercices de base (min. 2)
    const est = () => Math.round(items.reduce((t, x) => t + itemMinutes(x), 0))
    const protectedIds = new Set(main.filter((_m, j) => j >= main.length - wantCount(pl.slots)).map((m) => m.exId))
    let guard = 0
    while (est() > r.minutes && guard++ < 60) {
      const mains = items.filter((x) => x.block === 'main')
      const iso = [...mains].reverse().find((x) => EX_BY_ID[x.exId].kind === 'iso' && x.sets > 2)
      if (iso) { iso.sets--; continue }
      if (mains.length > (r.minutes <= 30 ? 3 : 4)) {
        const drop = [...mains].reverse().find((x) => !protectedIds.has(x.exId)) ?? mains[mains.length - 1]
        items.splice(items.indexOf(drop), 1); continue
      }
      const fin = items.find((x) => (x.block === 'finisher' || x.block === 'skill') && x.sets > 2)
      if (fin) { fin.sets--; continue }
      const fins = items.filter((x) => x.block === 'finisher' || x.block === 'mobility')
      if (fins.length > 1) { items.splice(items.indexOf(fins[fins.length - 1]), 1); continue }
      const big = [...mains].reverse().find((x) => x.sets > 3)
      if (big) { big.sets--; continue }
      const any = [...mains].reverse().find((x) => x.sets > 2)
      if (any) { any.sets--; continue }
      const extra = [...items].reverse().find((x) => x.block === 'finisher' || x.block === 'mobility')
      if (extra) { items.splice(items.indexOf(extra), 1); continue }
      const skills = items.filter((x) => x.block === 'skill')
      if (skills.length > 1) { items.splice(items.indexOf(skills[skills.length - 1]), 1); continue }
      if (mains.length > 3) { items.splice(items.indexOf(mains[mains.length - 1]), 1); continue }
      break
    }
    return { id: `s${i}`, title: pl.tpl.title, kind: 'strength' as const, items, estMin: est() }
  })

  // Planning de la semaine : séances de force + cardio sur les jours libres
  const schedule: (string | null)[] = Array(7).fill(null)
  DAYS[clamp(days, 1, 6)].forEach((d, i) => { schedule[d] = sessions[i].id })
  const cardio = maint ? cardioSessions(p, c).slice(0, 1) : cardioSessions(p, c)
  const free = [2, 5, 6, 3, 1, 4, 0].filter((d) => schedule[d] === null)
  cardio.forEach((s, i) => {
    if (free[i] !== undefined) { schedule[free[i]] = s.id; sessions.push(s) }
    else { const host = sessions[i % sessions.length]; host.items.push({ ...s.items[0], block: 'finisher', minutes: 15 }); host.estMin += 15 }
  })

  const blockWeeks = p.recovery === 'R3' || p.age >= 45 ? 4 : p.level === 'DEB' ? 6 : 5
  const rules: L[] = maint ? [
    l('Mêmes charges et même effort qu’en fin de progression : c’est l’intensité qui maintient le muscle.', 'Same loads and effort as at the end of progression: intensity is what keeps the muscle.'),
    l('Pesée moyenne et tour de taille toutes les 2 semaines. Dérive de plus de 2 % : mini-cycle correctif de 4 semaines.', 'Average weigh-in and waist every 2 weeks. Drift over 2%: 4-week corrective mini-cycle.'),
  ] : [
    l('Double progression : quand toutes les séries atteignent le haut de la fourchette, augmente la charge (+2,5 kg polyarticulaire, +1 kg isolation ; au poids du corps, variante plus dure).', 'Double progression: when every set hits the top of the range, add load (+2.5 kg compounds, +1 kg isolation; bodyweight: harder variant).'),
    l(`Blocs de ${blockWeeks} semaines : la dernière est un deload (séries −40 %, mêmes charges).`, `${blockWeeks}-week blocks: the last one is a deload (sets −40%, same loads).`),
    l(`Volume : +2 séries par muscle toutes les 3 semaines si tu progresses et récupères bien, jusqu’à ${r.setsPerMuscle + 4 > 22 ? 22 : r.setsPerMuscle + 4} maximum.`, `Volume: +2 sets per muscle every 3 weeks if you progress and recover well, up to ${r.setsPerMuscle + 4 > 22 ? 22 : r.setsPerMuscle + 4} max.`),
    l('Nouveau bloc : on garde les mouvements de base, on change 1 à 2 exercices d’isolation.', 'New block: keep the main lifts, swap 1–2 isolation exercises.'),
    ...(p.skills.some((s) => ['parkour', 'jump', 'bone', 'speed'].includes(s)) ? [l('Impacts (sauts, drops, sprints) : on augmente par paliers de 4 semaines, car tendons et os s’adaptent plus lentement que les muscles. Pas de hauteur de drop au-delà de ce que tu réceptionnes proprement.', 'Impacts (jumps, drops, sprints): increase in 4-week steps, as tendons and bones adapt slower than muscle. Never drop higher than you can land cleanly.')] : []),
    ...(p.skills.includes('parkour') ? [l('Les flips s’apprennent sur tapis, avec encadrement.', 'Flips are learned on mats, with coaching.')] : []),
  ]
  return { mode, split: split.name, sessions, schedule, blockWeeks, rules, routines: routines(p) }
}

// ——— Où en est-on aujourd'hui ?
export function today(prog: Program, startISO: string, now = new Date()) {
  const start = new Date(startISO); start.setHours(0, 0, 0, 0)
  const d = new Date(now); d.setHours(0, 0, 0, 0)
  const days = Math.max(0, Math.round((d.getTime() - start.getTime()) / 86400000))
  const week = Math.floor(days / 7)
  const blockWeek = (week % prog.blockWeeks) + 1
  const dow = (now.getDay() + 6) % 7
  const id = prog.schedule[dow]
  return { week: week + 1, blockWeek, deload: prog.mode === 'progression' && blockWeek === prog.blockWeeks, dow, session: prog.sessions.find((s) => s.id === id) ?? null }
}

export function deloadSets(x: Prescription): number {
  return x.block === 'main' || x.block === 'skill' || x.block === 'finisher' ? Math.max(1, Math.round(x.sets * 0.6)) : x.sets
}

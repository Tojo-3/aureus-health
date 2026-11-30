// Moteur de profil déterministe : réponses → 13 dimensions + mesures calculées.
// Règles : docs/design.md (« Ce qu'on peut vraiment mesurer », « Les dimensions du profil », « Règles de nutrition »).
import type { Answers } from './questions'

export type Sex = 'H' | 'F'
export type Comp = 'G1' | 'G2' | 'G3' | 'G4' | 'G5'
export type Somato = 'END' | 'MES' | 'ECT' | 'MEN' | 'MEC' | 'EME' | 'ECM'
export type Level = 'DEB' | 'INT' | 'AVA'
export type Fiber = 'RAP' | 'MIX' | 'LENT'
export type Recovery = 'R1' | 'R2' | 'R3'
export type Daily = 'SED' | 'MIX' | 'ACT'
export type Goal = 'SEC' | 'RECOMP' | 'MASSE' | 'ATHL' | 'ESTH' | 'SANTE'
export type Place = 'SALLE' | 'MAISON-H' | 'MAISON-0'
export type Skill = 'speed' | 'endurance' | 'jump' | 'parkour' | 'bone' | 'mobility' | 'grip'
export type Phase = 'SEC' | 'RECOMP' | 'MASSE' | 'MAINTIEN'

export interface Profile {
  sex: Sex
  age: number
  ageBand: 16 | 30 | 45 | 60
  heightCm: number
  weightKg: number
  bodyFat: number
  bodyFatSource: 'measured' | 'navy' | 'silhouette' | 'bmi'
  comp: Comp
  frame: 'small' | 'medium' | 'large' | null
  somato: Somato
  somatoScores: { endo: number; meso: number; ecto: number }
  level: Level
  fiber: Fiber
  fiberSource: 'test' | 'sports' | 'default'
  recovery: Recovery
  daily: Daily
  limits: string[]
  painEffort: boolean
  mobilityFails: string[]
  goal: Goal
  phase: Phase
  phaseConflict: boolean
  skills: Skill[]
  priorities: string[]
  place: Place
  outdoor: boolean
  daysMax: number
  minutesMax: number
  lbm: number
  bmi: number
  whtr: number | null
  bmr: number
  weightTendency: 'hard' | 'normal' | 'easy' | null
  safety: boolean
  signals: string[]
  answers: Answers
}

const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
const obj = (a: Answers, k: string): Record<string, unknown> => (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? (a[k] as Record<string, unknown>) : {})
const arr = (a: Answers, k: string): string[] => (Array.isArray(a[k]) ? (a[k] as string[]).filter((x) => x !== 'none') : [])
const str = (a: Answers, k: string): string | undefined => (typeof a[k] === 'string' && a[k] !== '__skipped' ? (a[k] as string) : undefined)
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

export function computeProfile(a: Answers): Profile {
  const sex: Sex = a.sex === 'F' ? 'F' : 'H'
  const b = obj(a, 'basics')
  const age = num(b.age) ?? 30
  const h = num(b.heightCm) ?? 175
  const w = num(b.weightKg) ?? 75
  const ageBand = age >= 60 ? 60 : age >= 45 ? 45 : age >= 30 ? 30 : 16
  const bmi = w / (h / 100) ** 2

  // Taux de gras : mesuré > US Navy > silhouette > IMC (Deurenberg)
  const g = obj(a, 'girths')
  const waist = num(g.waistCm), neck = num(g.neckCm), hip = num(obj(a, 'hip').hipCm)
  let bodyFat: number, bodyFatSource: Profile['bodyFatSource']
  const measured = num(obj(a, 'measuredFat').pct)
  if (measured) { bodyFat = measured; bodyFatSource = 'measured' }
  else if (waist && neck && waist > neck && (sex === 'H' || hip)) {
    bodyFat = sex === 'H'
      ? 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h)) - 450
      : 495 / (1.29579 - 0.35004 * Math.log10(waist + (hip as number) - neck) + 0.221 * Math.log10(h)) - 450
    bodyFatSource = 'navy'
  } else if (str(a, 'silhouette')) {
    const base: Record<string, number> = { '1': 10, '2': 12, '3': 14, '4': 20, '5': 27, '6': 33 }
    bodyFat = base[str(a, 'silhouette') as string] + (sex === 'F' ? 8 : 0)
    bodyFatSource = 'silhouette'
  } else {
    bodyFat = 1.2 * bmi + 0.23 * age - 10.8 * (sex === 'H' ? 1 : 0) - 5.4
    bodyFatSource = 'bmi'
  }
  bodyFat = Math.round(clamp(bodyFat, sex === 'H' ? 4 : 10, 55) * 10) / 10
  const off = sex === 'F' ? 8 : 0
  const comp: Comp = bodyFat < 10 + off ? 'G1' : bodyFat < 15 + off ? 'G2' : bodyFat < 20 + off ? 'G3' : bodyFat < 25 + off ? 'G4' : 'G5'
  const lbm = w * (1 - bodyFat / 100)

  // Ossature (taille / poignet)
  const fr = obj(a, 'frame')
  const wrist = num(fr.wristCm), arm = num(fr.armCm)
  let frame: Profile['frame'] = null
  if (wrist) {
    const r = h / wrist
    const [hiR, loR] = sex === 'H' ? [10.4, 9.6] : [11, 10.1]
    frame = r > hiR ? 'small' : r < loR ? 'large' : 'medium'
  }

  const weightTendency = (str(a, 'weightTendency') as Profile['weightTendency']) ?? null
  const experience = str(a, 'experience') ?? 'none'

  // Somatotype approximatif (notes 1 à 3)
  const endo = { G1: 1, G2: 1.5, G3: 2, G4: 2.5, G5: 3 }[comp]
  const hwr = h / Math.cbrt(w)
  let ecto = hwr > 44 ? 3 : hwr > 42 ? 2.5 : hwr > 40.5 ? 2 : hwr > 39 ? 1.5 : 1
  if (weightTendency === 'hard') ecto += 0.5
  if (weightTendency === 'easy') ecto -= 0.5
  if (frame === 'small') ecto += 0.5
  let meso = 2
  if (arm) {
    const ratio = (arm / h) * 100 + (sex === 'F' ? 2 : 0)
    meso += ratio > 21 ? 1 : ratio > 19 ? 0.5 : ratio < 17 ? -0.5 : 0
  }
  if (frame === 'large') meso += 0.5
  if (experience === '3y+') meso += 0.5
  if (str(a, 'silhouette') === '3') meso += 0.5
  if (comp === 'G5') meso -= 0.5
  const scores = { endo, meso: clamp(meso, 1, 3), ecto: clamp(ecto, 1, 3) }
  const sorted = (Object.entries(scores) as [keyof typeof scores, number][]).sort((x, y) => y[1] - x[1])
  const [d1, d2] = sorted
  let somato: Somato
  const mixed = d1[1] - d2[1] <= 0.5
  if (d1[0] === 'meso') somato = mixed ? (d2[0] === 'endo' ? 'MEN' : 'MEC') : 'MES'
  else if (d1[0] === 'endo') somato = mixed && d2[0] === 'meso' ? 'EME' : 'END'
  else somato = mixed && d2[0] === 'meso' ? 'ECM' : 'ECT'

  // Niveau
  const t = obj(a, 'tests')
  const push = num(t.pushups), plank = num(t.plankSec), squats = num(t.squats60)
  const strongTests = (push ?? 0) >= (sex === 'H' ? 35 : 20) && (plank ?? 0) >= 120
  const decentTests = (push ?? 0) >= (sex === 'H' ? 20 : 10) && (squats ?? 0) >= 35
  let level: Level = experience === '3y+' ? 'AVA' : experience === '6m-3y' ? 'INT' : 'DEB'
  if (experience === 'stopped') level = decentTests ? 'INT' : 'DEB'
  if (level === 'DEB' && strongTests) level = 'INT'

  // Fibres
  let fs = 0, fiberSource: Profile['fiberSource'] = 'default'
  const reps = num(obj(a, 'reps80').reps)
  if (reps) { fs += reps < 7 ? 2 : reps > 12 ? -2 : 0; fiberSource = 'test' }
  const sports = arr(a, 'sports').concat(arr(a, 'trainingTypes'))
  const explosive = sports.filter((s) => ['sprint', 'jump', 'gymnastics', 'combat', 'football', 'parkour', 'team'].includes(s)).length
  if (explosive) { fs += Math.min(1.5, explosive * 0.75); if (fiberSource === 'default') fiberSource = 'sports' }
  if (sports.includes('endurance') || sports.includes('cardio')) { fs -= 1.5; if (fiberSource === 'default') fiberSource = 'sports' }
  const jump = num(t.broadJumpCm)
  if (jump) {
    const r = jump / h
    fs += r > (sex === 'H' ? 1.35 : 1.15) ? 1 : r < (sex === 'H' ? 1 : 0.85) ? -0.5 : 0
    if (fiberSource === 'default') fiberSource = 'sports'
  }
  const fiber: Fiber = fs >= 1.5 ? 'RAP' : fs <= -1.5 ? 'LENT' : 'MIX'

  // Récupération
  const sleepH = num(obj(a, 'sleep').hours) ?? 7
  const sq = Number(str(a, 'sleepQuality') ?? 3), stress = Number(str(a, 'stress') ?? 3)
  const alcohol = str(a, 'alcohol'), steps = str(a, 'steps'), sitting = str(a, 'sitting') ?? '4-8'
  let rp = 0
  rp += sleepH < 6 ? 2 : sleepH < 7 ? 1 : 0
  rp += sq <= 2 ? 1.5 : sq === 3 ? 0.5 : 0
  rp += stress >= 5 ? 2 : stress === 4 ? 1 : 0
  rp += alcohol === 'daily' ? 1.5 : alcohol === 'weekly' ? 0.5 : 0
  rp += steps === 'physical' ? 1 : 0
  rp += age >= 60 ? 1 : age >= 45 ? 0.5 : 0
  const recovery: Recovery = rp <= 1 ? 'R1' : rp <= 3 ? 'R2' : 'R3'

  // Quotidien
  let daily: Daily = 'MIX'
  if (['8-12', '12+'].includes(sitting) && !['high', 'physical'].includes(steps ?? '')) daily = 'SED'
  else if (steps === 'physical' || (steps === 'high' && sitting !== '12+') || (sitting === '<4' && steps !== 'low')) daily = 'ACT'

  const limits = arr(a, 'injuries')
  const mobilityFails = ['mobToes', 'mobSquat', 'mobOverhead', 'mobRotation'].filter((k) => ['no', 'partial'].includes(str(a, k) ?? ''))

  // Objectif et phase
  const goal = (str(a, 'goal') as Goal) ?? 'SANTE'
  let phase: Phase = 'MAINTIEN', phaseConflict = false
  if (goal === 'SEC') phase = 'SEC'
  else if (goal === 'RECOMP') phase = 'RECOMP'
  else if (goal === 'MASSE') {
    phase = 'MASSE'
    if (comp === 'G5' || comp === 'G4') { phase = 'RECOMP'; phaseConflict = true }
  } else if (goal === 'ESTH') phase = comp === 'G4' || comp === 'G5' ? 'SEC' : comp === 'G3' ? 'RECOMP' : 'MAINTIEN'
  else if (goal === 'ATHL' && comp === 'G5') phase = 'RECOMP'
  else if (goal === 'SANTE' && (comp === 'G5' || comp === 'G4')) phase = 'RECOMP'

  const eq = arr(a, 'equipment')
  const place: Place = eq.includes('gym') ? 'SALLE' : eq.includes('dumbbells') ? 'MAISON-H' : 'MAISON-0'

  const whtr = waist ? Math.round((waist / h) * 100) / 100 : null
  const bmr = bodyFatSource === 'measured' || bodyFatSource === 'navy'
    ? 370 + 21.6 * lbm
    : 10 * w + 6.25 * h - 5 * age + (sex === 'H' ? 5 : -161)

  // Signaux santé (jamais de diagnostic)
  const signals: string[] = []
  if (whtr !== null && whtr >= 0.5) signals.push('waist')
  if (str(a, 'swelling') === 'often' || (str(a, 'swelling') === 'sometimes' && daily === 'SED')) signals.push('swelling')
  if (recovery === 'R3' || stress >= 4) signals.push('stress')
  const blood = obj(a, 'blood'), vit = obj(a, 'vitals')
  if ((num(blood.ldl) ?? 0) >= 1.6 || (num(blood.cholTotal) ?? 0) >= 2.4) signals.push('lipids')
  if ((num(blood.glucose) ?? 0) >= 1.1) signals.push('glucose')
  if ((num(vit.sys) ?? 0) >= 140 || (num(vit.dia) ?? 0) >= 90) signals.push('bp')
  if (num(blood.vitD) !== undefined && (num(blood.vitD) as number) < 20) signals.push('vitD')
  if (num(blood.ferritin) !== undefined && (num(blood.ferritin) as number) < 30) signals.push('iron')
  if (a.painEffort === true) signals.push('pain')

  return {
    sex, age, ageBand, heightCm: h, weightKg: w, bodyFat, bodyFatSource, comp, frame, somato, somatoScores: scores,
    level, fiber, fiberSource, recovery, daily, limits, painEffort: a.painEffort === true, mobilityFails,
    goal, phase, phaseConflict, skills: arr(a, 'skills') as Skill[], priorities: arr(a, 'priorities'), place,
    outdoor: eq.includes('outdoor'), daysMax: Number(str(a, 'daysMax') ?? 3), minutesMax: Number(str(a, 'minutesMax') ?? 60),
    lbm: Math.round(lbm * 10) / 10, bmi: Math.round(bmi * 10) / 10, whtr, bmr: Math.round(bmr), weightTendency,
    safety: ['safety_heart', 'safety_chest', 'safety_faint', 'safety_chronic', 'safety_pregnant', 'safety_surgery'].some((k) => a[k] === true),
    signals, answers: a,
  }
}

const SKILL_CODE: Record<Skill, string> = { speed: 'VIT', endurance: 'END', jump: 'DET', parkour: 'PK', bone: 'OS', mobility: 'MOB', grip: 'GRP' }
const LIMIT_CODE: Record<string, string> = { back: 'DOS', shoulder: 'EPA', knee: 'GEN', hip: 'HAN', neck: 'COU', elbow: 'COD', wrist: 'POI', ankle: 'CHE' }

export function profileCode(p: Profile, days?: number, minutes?: number): string {
  const lim = p.limits.length === 0 ? '0' : p.limits.length > 2 ? 'MULTI' : p.limits.map((l) => LIMIT_CODE[l] ?? l).join('+')
  const sk = p.skills.length ? p.skills.map((s) => SKILL_CODE[s]).join('+') : '—'
  return [p.sex, p.ageBand, p.comp, p.somato, p.level, p.fiber, p.recovery, p.daily, lim, p.goal, sk, p.place, `${days ?? p.daysMax}J${minutes ?? p.minutesMax}`].join('·')
}

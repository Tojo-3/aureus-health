import type { Prescription } from '../engine/program'
import type { Muscle, Eq } from '../engine/exercises'
import { EX_BY_ID } from '../engine/exercises'

type Lang = 'fr' | 'en'

export const MUSCLE: Record<Muscle, { fr: string; en: string }> = {
  chest: { fr: 'Pectoraux', en: 'Chest' }, back: { fr: 'Dos', en: 'Back' }, shoulders: { fr: 'Épaules', en: 'Shoulders' },
  biceps: { fr: 'Biceps', en: 'Biceps' }, triceps: { fr: 'Triceps', en: 'Triceps' }, quads: { fr: 'Quadriceps', en: 'Quads' },
  hams: { fr: 'Ischios', en: 'Hamstrings' }, glutes: { fr: 'Fessiers', en: 'Glutes' }, calves: { fr: 'Mollets', en: 'Calves' },
  core: { fr: 'Abdos / gainage', en: 'Core' }, forearms: { fr: 'Avant-bras', en: 'Forearms' }, full: { fr: 'Corps entier', en: 'Full body' },
}
export const EQUIP: Record<Eq, { fr: string; en: string }> = {
  none: { fr: 'Sans matériel', en: 'No equipment' }, box: { fr: 'Banc, marche ou chaise', en: 'Bench, step or chair' }, db: { fr: 'Haltères', en: 'Dumbbells' },
  bar: { fr: 'Barre de traction', en: 'Pull-up bar' }, band: { fr: 'Élastique', en: 'Band' }, barbell: { fr: 'Barre', en: 'Barbell' },
  bench: { fr: 'Banc', en: 'Bench' }, cable: { fr: 'Poulie', en: 'Cable' }, machine: { fr: 'Machine', en: 'Machine' },
  kb: { fr: 'Kettlebell', en: 'Kettlebell' }, cardio: { fr: 'Machine cardio', en: 'Cardio machine' }, outdoor: { fr: 'Spot extérieur', en: 'Outdoor spot' }, pool: { fr: 'Piscine', en: 'Pool' },
}
export const BLOCK: Record<Prescription['block'], { fr: string; en: string }> = {
  warmup: { fr: 'Échauffement', en: 'Warm-up' }, skill: { fr: 'Compétences', en: 'Skills' }, main: { fr: 'Principal', en: 'Main work' },
  finisher: { fr: 'Renforcement et protection', en: 'Strengthen and protect' }, mobility: { fr: 'Mobilité', en: 'Mobility' },
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function fmtPresc(x: Prescription, lang: Lang, deload = false): { dose: string; rest: string | null; effort: string | null } {
  const e = EX_BY_ID[x.exId]
  const fr = lang === 'fr'
  const sets = deload && ['main', 'skill', 'finisher'].includes(x.block) ? Math.max(1, Math.round(x.sets * 0.6)) : x.sets
  const side = e?.uni ? (fr ? ' / côté' : ' / side') : ''
  let dose = ''
  if (x.minutes) dose = `${x.minutes} min`
  else if (x.seconds) dose = `${sets} × ${x.seconds} s${side}`
  else if (x.meters) dose = `${sets} × ${x.meters} m`
  else if (x.reps) dose = `${sets} × ${x.reps[0] === x.reps[1] ? x.reps[0] : `${x.reps[0]}–${x.reps[1]}`}${side}`
  const rest = x.restSec ? `${fr ? 'Repos' : 'Rest'} ${mmss(x.restSec)}` : null
  const effort = {
    rir13: fr ? '1–3 reps en réserve' : '1–3 reps in reserve', rir12: fr ? '1–2 reps en réserve' : '1–2 reps in reserve',
    rir02: fr ? '0–2 reps en réserve' : '0–2 reps in reserve', speed: fr ? 'Vitesse max, jamais à l’échec' : 'Max speed, never to failure',
    easy: fr ? 'Allure facile' : 'Easy pace', hard: fr ? 'Intense' : 'Hard', none: null,
  }[x.effort]
  return { dose, rest, effort }
}

export const DAY_SHORT = { fr: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'] }
export const DAY_LONG = {
  fr: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
}

// 16 archétypes. Le plus proche du profil est choisi sur 5 dimensions clés
// (objectif, silhouette, fibres, compétences, niveau) + quelques signaux forts.
// Bannière : public/media/banners/<id>.jpg (1200×400). Si absente, visuel neutre.
import type { Fiber, Goal, Level, Profile, Skill, Somato } from './profile'
import type { L } from './questions'

export interface Archetype {
  id: string
  name: L
  character: string
  work: string
  tagline: L
  sex?: 'F'
  goals: Goal[]
  somato: Somato[]
  fiber?: Fiber[]
  skills?: Skill[]
  level?: Level[]
  bonus?: (p: Profile) => number
}

export const ARCHETYPES: Archetype[] = [
  { id: 'killua', name: { fr: 'L’Éclair', en: 'The Lightning' }, character: 'Killua Zoldyck', work: 'Hunter × Hunter',
    tagline: { fr: 'Sec, rapide, explosif. Tout part des fibres rapides.', en: 'Lean, fast, explosive. It all starts with fast-twitch fibres.' },
    goals: ['SEC', 'ATHL'], somato: ['ECM', 'MEC', 'ECT'], fiber: ['RAP'], skills: ['speed', 'jump'] },
  { id: 'levi', name: { fr: 'L’Acrobate', en: 'The Acrobat' }, character: 'Levi Ackerman', work: 'L’Attaque des Titans',
    tagline: { fr: 'Compact, agile, précis. Le corps comme outil de mouvement.', en: 'Compact, agile, precise. The body as a movement tool.' },
    goals: ['ATHL', 'SEC'], somato: ['MES', 'MEC'], fiber: ['RAP', 'MIX'], skills: ['parkour', 'grip', 'mobility'],
    bonus: (p) => (p.skills.includes('parkour') ? 2.5 : 0) },
  { id: 'mikasa', name: { fr: 'La Combattante', en: 'The Fighter' }, character: 'Mikasa Ackerman', work: 'L’Attaque des Titans', sex: 'F',
    tagline: { fr: 'Puissante et sèche, prête à tout.', en: 'Powerful and lean, ready for anything.' },
    goals: ['ATHL', 'SEC'], somato: ['MES', 'MEC', 'MEN'], fiber: ['RAP', 'MIX'], skills: ['parkour', 'speed', 'jump'] },
  { id: 'rocklee', name: { fr: 'Le Bosseur', en: 'The Hard Worker' }, character: 'Rock Lee', work: 'Naruto',
    tagline: { fr: 'Pas de raccourci : la régularité fait le talent.', en: 'No shortcuts: consistency builds talent.' },
    goals: ['ATHL', 'RECOMP', 'SANTE'], somato: ['ECT', 'ECM', 'MEC'], fiber: ['LENT', 'MIX'], skills: ['endurance'], level: ['DEB'],
    bonus: (p) => (p.place !== 'SALLE' ? 1 : 0) },
  { id: 'saitama', name: { fr: 'Le Minimaliste', en: 'The Minimalist' }, character: 'Saitama', work: 'One Punch Man',
    tagline: { fr: 'Une routine simple, tenue tous les jours.', en: 'A simple routine, done every day.' },
    goals: ['SANTE', 'RECOMP'], somato: ['MES', 'MEN', 'EME', 'END'], level: ['DEB', 'INT'],
    bonus: (p) => (p.place === 'MAISON-0' ? 2.5 : 0) + (p.skills.length === 0 ? 0.5 : 0) },
  { id: 'allmight', name: { fr: 'Le Colosse', en: 'The Colossus' }, character: 'All Might', work: 'My Hero Academia',
    tagline: { fr: 'Gros gabarit, grosse force : on construit du volume.', en: 'Big frame, big strength: we build size.' },
    goals: ['MASSE'], somato: ['MEN', 'EME', 'MES'], fiber: ['RAP', 'MIX'], level: ['DEB', 'INT'],
    bonus: (p) => (p.place === 'SALLE' ? 1 : 0) + (['ECT', 'ECM'].includes(p.somato) ? -2 : 0) },
  { id: 'yujiro', name: { fr: 'Le Monstre', en: 'The Monster' }, character: 'Yujiro Hanma', work: 'Baki',
    tagline: { fr: 'Masse maximale, rythme maximal.', en: 'Maximum mass, maximum pace.' },
    goals: ['MASSE'], somato: ['MES', 'MEN'], fiber: ['RAP'], level: ['AVA'],
    bonus: (p) => (p.daysMax >= 5 ? 1.5 : 0) + (p.recovery === 'R1' ? 0.5 : 0) },
  { id: 'baki', name: { fr: 'Le Polyvalent', en: 'The All-Rounder' }, character: 'Baki Hanma', work: 'Baki',
    tagline: { fr: 'Force, vitesse et endurance, sans point faible.', en: 'Strength, speed and endurance, no weak spot.' },
    goals: ['ATHL'], somato: ['MES', 'MEC', 'MEN'], fiber: ['MIX', 'RAP'], skills: ['speed', 'endurance', 'jump', 'grip'], level: ['AVA', 'INT'] },
  { id: 'ippo', name: { fr: 'Le Cogneur', en: 'The Slugger' }, character: 'Ippo Makunouchi', work: 'Hajime no Ippo',
    tagline: { fr: 'Puissance et caisse : on perd le gras en gardant la frappe.', en: 'Power and stamina: lose fat, keep the punch.' },
    goals: ['RECOMP', 'ATHL'], somato: ['MEN', 'MES', 'EME'], fiber: ['MIX', 'RAP'], skills: ['endurance', 'grip'],
    bonus: (p) => (['combat'].some((s) => [...(p.answers.sports as string[] ?? []), ...(p.answers.trainingTypes as string[] ?? [])].includes(s)) ? 2 : 0) },
  { id: 'hinata', name: { fr: 'Le Sauteur', en: 'The Jumper' }, character: 'Shoyo Hinata', work: 'Haikyu!!',
    tagline: { fr: 'Léger, nerveux, et des ressorts dans les jambes.', en: 'Light, springy, with coiled legs.' },
    goals: ['ATHL', 'SEC'], somato: ['ECT', 'ECM'], fiber: ['RAP'], skills: ['jump', 'speed'] },
  { id: 'mash', name: { fr: 'La Force tranquille', en: 'The Quiet Strength' }, character: 'Mash Burnedead', work: 'Mashle',
    tagline: { fr: 'Des muscles construits au poids du corps, sans bruit.', en: 'Muscle built with bodyweight, quietly.' },
    goals: ['MASSE', 'ATHL'], somato: ['ECT', 'ECM', 'MEC', 'MES'], fiber: ['MIX', 'RAP'], skills: ['grip'],
    bonus: (p) => (p.place !== 'SALLE' ? 2 : 0) },
  { id: 'maki', name: { fr: 'La Guerrière', en: 'The Warrior' }, character: 'Maki Zenin', work: 'Jujutsu Kaisen', sex: 'F',
    tagline: { fr: 'Force et athlétisme forgés en salle.', en: 'Strength and athleticism forged in the gym.' },
    goals: ['ATHL', 'RECOMP', 'ESTH'], somato: ['MES', 'MEC', 'MEN'], fiber: ['RAP', 'MIX'], level: ['INT', 'AVA'],
    bonus: (p) => (p.place === 'SALLE' ? 1.5 : 0) },
  { id: 'biscuit', name: { fr: 'La Puissance cachée', en: 'The Hidden Power' }, character: 'Biscuit Krueger', work: 'Hunter × Hunter', sex: 'F',
    tagline: { fr: 'Apparence fine, force réelle.', en: 'Slim on the outside, real strength inside.' },
    goals: ['MASSE', 'ESTH', 'SANTE'], somato: ['ECT', 'ECM', 'MEC', 'MES'], fiber: ['RAP', 'MIX'] },
  { id: 'senku', name: { fr: 'Le Cerveau qui s’y met', en: 'The Brain Who Starts' }, character: 'Senku Ishigami', work: 'Dr. Stone',
    tagline: { fr: 'Beaucoup assis, peu de récupération : on reconstruit la base, méthodiquement.', en: 'Lots of sitting, low recovery: rebuild the base, methodically.' },
    goals: ['SANTE', 'RECOMP'], somato: ['ECT', 'END', 'EME', 'ECM'], level: ['DEB'],
    bonus: (p) => (p.daily === 'SED' ? 2 : 0) + (p.recovery === 'R3' ? 2 : 0) },
  { id: 'roshi', name: { fr: 'Le Vieux Maître', en: 'The Old Master' }, character: 'Tortue Géniale', work: 'Dragon Ball',
    tagline: { fr: 'Durer : os, mobilité et force utile.', en: 'Built to last: bones, mobility, useful strength.' },
    goals: ['SANTE', 'RECOMP', 'ATHL'], somato: ['MEN', 'EME', 'MES', 'END'], skills: ['bone', 'mobility'],
    bonus: (p) => (p.age >= 45 ? 5 : -5) },
  { id: 'jotaro', name: { fr: 'Le Sculpté', en: 'The Sculpted' }, character: 'Jotaro Kujo', work: 'JoJo’s Bizarre Adventure',
    tagline: { fr: 'Le rendu avant la performance : épaules, dos, bras.', en: 'Looks first: shoulders, back, arms.' },
    goals: ['ESTH'], somato: ['MES', 'MEN', 'MEC'], fiber: ['MIX', 'RAP'],
    bonus: (p) => (p.goal === 'ESTH' ? 2 : 0) + (p.priorities.some((x) => ['shoulders', 'back', 'arms'].includes(x)) ? 1 : 0) },
]

export function scoreArchetype(a: Archetype, p: Profile): number {
  if (a.sex === 'F' && p.sex !== 'F') return -Infinity
  let s = 0
  if (a.goals[0] === p.goal) s += 4
  else if (a.goals.includes(p.goal)) s += 2.5
  if (a.somato.includes(p.somato)) s += 2 - a.somato.indexOf(p.somato) * 0.3
  if (a.fiber?.includes(p.fiber)) s += 1.5
  if (a.level) s += a.level.includes(p.level) ? 1.5 : -1
  if (a.skills) s += Math.min(3, p.skills.filter((k) => a.skills!.includes(k)).length * 1.5)
  if (p.sex === 'F' && a.sex === 'F') s += 0.75
  return s + (a.bonus?.(p) ?? 0)
}

export function matchArchetype(p: Profile): { best: Archetype; runnerUp: Archetype } {
  const ranked = ARCHETYPES.map((a) => ({ a, s: scoreArchetype(a, p) })).sort((x, y) => y.s - x.s)
  return { best: ranked[0].a, runnerUp: ranked[1].a }
}

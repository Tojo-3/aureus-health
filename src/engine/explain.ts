// Libellés et paragraphes « pourquoi », assemblés depuis des textes écrits à l'avance.
import type { Profile } from './profile'
import type { L } from './questions'
import type { Nutrition } from './plan'

const l = (fr: string, en: string): L => ({ fr, en })

export const SOMATO_LABEL: Record<Profile['somato'], L> = {
  END: l('Endomorphe', 'Endomorph'), MES: l('Mésomorphe', 'Mesomorph'), ECT: l('Ectomorphe', 'Ectomorph'),
  MEN: l('Méso-endo', 'Meso-endo'), MEC: l('Méso-ecto', 'Meso-ecto'), EME: l('Endo-méso', 'Endo-meso'), ECM: l('Ecto-méso', 'Ecto-meso'),
}
export const FIBER_LABEL: Record<Profile['fiber'], L> = { RAP: l('Rapides', 'Fast-twitch'), MIX: l('Mixtes', 'Mixed'), LENT: l('Lentes', 'Slow-twitch') }
export const LEVEL_LABEL: Record<Profile['level'], L> = { DEB: l('Débutant', 'Beginner'), INT: l('Intermédiaire', 'Intermediate'), AVA: l('Avancé', 'Advanced') }
export const RECOVERY_LABEL: Record<Profile['recovery'], L> = { R1: l('Bonne', 'Good'), R2: l('Moyenne', 'Average'), R3: l('Faible', 'Low') }
export const DAILY_LABEL: Record<Profile['daily'], L> = { SED: l('Sédentaire', 'Sedentary'), MIX: l('Mixte', 'Mixed'), ACT: l('Actif', 'Active') }
export const GOAL_LABEL: Record<Profile['goal'], L> = {
  SEC: l('Sec', 'Lean'), RECOMP: l('Recomposition', 'Recomposition'), MASSE: l('Masse', 'Mass'),
  ATHL: l('Athlétique', 'Athletic'), ESTH: l('Esthétique', 'Aesthetic'), SANTE: l('Santé et forme', 'Health and fitness'),
}
export const PHASE_LABEL: Record<Profile['phase'], L> = { SEC: l('Sèche', 'Cut'), RECOMP: l('Recomposition', 'Recomposition'), MASSE: l('Prise de masse', 'Lean bulk'), MAINTIEN: l('Maintien', 'Maintenance') }
const SKILL_LABEL: Record<string, L> = {
  speed: l('vitesse', 'speed'), endurance: l('endurance', 'endurance'), jump: l('détente', 'jumping'), parkour: l('parkour', 'parkour'),
  bone: l('os solides', 'strong bones'), mobility: l('mobilité', 'mobility'), grip: l('grip', 'grip'),
}
const LIMIT_LABEL: Record<string, L> = {
  neck: l('cou', 'neck'), shoulder: l('épaule', 'shoulder'), elbow: l('coude', 'elbow'), wrist: l('poignet', 'wrist'),
  back: l('bas du dos', 'lower back'), hip: l('hanche', 'hip'), knee: l('genou', 'knee'), ankle: l('cheville', 'ankle'),
}
const join = (xs: string[], lang: 'fr' | 'en') => xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + (lang === 'fr' ? ' et ' : ' and ') + xs[xs.length - 1]

export interface Why { title: L; text: L }

export function whyTraining(p: Profile): Why[] {
  const out: Why[] = []
  const src = { measured: l('mesuré', 'measured'), navy: l('estimé par tes mensurations (formule US Navy)', 'estimated from your measurements (US Navy formula)'), silhouette: l('estimé depuis la silhouette choisie', 'estimated from the chosen silhouette'), bmi: l('estimé depuis ton IMC, à affiner avec un mètre ruban', 'estimated from your BMI, refine with a tape measure') }[p.bodyFatSource]
  const ph = PHASE_LABEL[p.phase]
  out.push({ title: l('Point de départ', 'Starting point'), text: l(
    `Taux de gras ${src.fr} : ~${p.bodyFat} %. Avec l’objectif « ${GOAL_LABEL[p.goal].fr} », ta première phase est : ${ph.fr.toLowerCase()}.` + (p.phaseConflict ? ' Partir en prise de masse avec ce taux de gras ajouterait surtout du gras : on commence par une recompo, puis on bascule. Tu gardes le dernier mot.' : ''),
    `Body fat ${src.en}: ~${p.bodyFat}%. With the “${GOAL_LABEL[p.goal].en}” goal, your first phase is: ${ph.en.toLowerCase()}.` + (p.phaseConflict ? ' Bulking at this body-fat level would mostly add fat: we start with a recomp, then switch. You keep the final say.' : '')) })
  out.push({ title: l('Niveau', 'Level'), text: {
    DEB: l('Débutant : volume bas (6 à 8 séries par muscle et par semaine), mouvements simples, progression rapide. Le corps répond vite au début.', 'Beginner: low volume (6–8 sets per muscle per week), simple movements, fast progress. The body responds quickly early on.'),
    INT: l('Intermédiaire : 10 à 12 séries par muscle pour commencer, montée de 2 séries toutes les 3 semaines tant que la récupération suit.', 'Intermediate: 10–12 sets per muscle to start, +2 sets every 3 weeks while recovery keeps up.'),
    AVA: l('Avancé : 12 à 14 séries par muscle, montée lente : les gains se gagnent sur le volume et la précision.', 'Advanced: 12–14 sets per muscle, slow increases: gains come from volume and precision.'),
  }[p.level] })
  out.push({ title: l('Fibres', 'Fibres'), text: {
    RAP: l('Tes réponses tirent vers des fibres rapides : environ 20 % de séries en plus dans les plages lourdes (4 à 6 reps), et du travail de puissance.', 'Your answers lean fast-twitch: about 20% more sets in heavy ranges (4–6 reps), plus power work.'),
    LENT: l('Tes réponses tirent vers des fibres lentes : environ 20 % de séries en plus dans les plages longues (12 à 20 reps).', 'Your answers lean slow-twitch: about 20% more sets in high-rep ranges (12–20 reps).'),
    MIX: l('Fibres mixtes : répartition équilibrée entre séries lourdes, moyennes et longues.', 'Mixed fibres: balanced split between heavy, moderate and high-rep sets.'),
  }[p.fiber] })
  out.push({ title: l('Récupération', 'Recovery'), text: {
    R1: l('Bonne récupération : tu peux viser le haut de ta plage de volume.', 'Good recovery: you can aim for the top of your volume range.'),
    R2: l('Récupération moyenne : volume au milieu de ta plage, deload toutes les 5 à 6 semaines.', 'Average recovery: mid-range volume, deload every 5–6 weeks.'),
    R3: l('Récupération faible (sommeil, stress ou âge) : plafond de volume réduit de 25 %, blocs de 4 semaines et deload plus fréquent. Améliorer le sommeil fera plus que des séries en plus.', 'Low recovery (sleep, stress or age): volume cap cut by 25%, 4-week blocks and more frequent deloads. Better sleep will do more than extra sets.'),
  }[p.recovery] })
  if (p.daily === 'SED') out.push({ title: l('Quotidien', 'Daily life'), text: l('Tu es assis la majeure partie de la journée : 2 minutes de marche toutes les 30 minutes et une routine dos de 8 minutes chaque jour, en plus des séances.', 'You sit most of the day: 2 minutes of walking every 30 minutes and an 8-minute back routine daily, on top of sessions.') })
  if (p.limits.length) out.push({ title: l('Limitations', 'Limitations'), text: l(
    `Zones signalées : ${join(p.limits.map((x) => LIMIT_LABEL[x]?.fr ?? x), 'fr')}. Les exercices qui les chargent sont remplacés par des variantes plus sûres.` + (p.painEffort ? ' Une douleur augmente à l’effort : les exercices concernés sont exclus, un avis de kiné est conseillé.' : ''),
    `Flagged areas: ${join(p.limits.map((x) => LIMIT_LABEL[x]?.en ?? x), 'en')}. Exercises that load them are swapped for safer variants.` + (p.painEffort ? ' One pain gets worse with effort: related exercises are excluded, a physio check is advised.' : '')) })
  if (p.mobilityFails.length) out.push({ title: l('Mobilité', 'Mobility'), text: l(`${p.mobilityFails.length} test(s) de mobilité non réussi(s) : 10 minutes de mobilité ciblée 3 à 5 fois par semaine.`, `${p.mobilityFails.length} mobility test(s) not passed: 10 minutes of targeted mobility 3–5 times a week.`) })
  if (p.skills.length) out.push({ title: l('Compétences', 'Skills'), text: l(
    `Modules ajoutés : ${join(p.skills.map((s) => SKILL_LABEL[s].fr), 'fr')}. Chaque module combine des exercices pour acquérir la compétence et d’autres pour renforcer tendons, os et articulations, qui s’adaptent plus lentement que les muscles.` + (p.skills.includes('parkour') ? ' Parkour : priorité aux réceptions, aux chevilles et aux poignets.' : ''),
    `Added modules: ${join(p.skills.map((s) => SKILL_LABEL[s].en), 'en')}. Each module pairs skill work with strengthening of tendons, bones and joints, which adapt slower than muscle.` + (p.skills.includes('parkour') ? ' Parkour: landings, ankles and wrists come first.' : '')) })
  if (p.goal === 'ESTH') out.push({ title: l('Esthétique', 'Aesthetic'), text: l('Priorité au rendu : épaules, dos large, haut des pectoraux, bras et abdos, surtout en 8 à 15 reps avec beaucoup d’isolation.', 'Looks first: shoulders, wide back, upper chest, arms and abs, mostly 8–15 reps with plenty of isolation.') })
  out.push({ title: l('Lieu', 'Place'), text: {
    SALLE: l('Salle : charges libres et machines, progression par la charge.', 'Gym: free weights and machines, progress by adding load.'),
    'MAISON-H': l('Maison avec haltères : progression par la charge et le tempo.', 'Home with dumbbells: progress by load and tempo.'),
    'MAISON-0': l('Maison sans matériel : progression par des variantes plus dures (levier, tempo, unilatéral).', 'Home, no equipment: progress through harder variants (leverage, tempo, single-limb).'),
  }[p.place] })
  return out
}

export function whyNutrition(p: Profile, n: Nutrition): Why[] {
  const out: Why[] = [{ title: l('Calories', 'Calories'), text: l(
    `Dépense estimée ~${n.tdee} kcal. Départ à ${n.kcal} kcal (${n.adjustPct > 0 ? '+' : ''}${n.adjustPct} %). L’app recale toutes les 2 semaines selon ton poids réel : aucune formule n’est exacte pour une personne. C’est ce recalage qui dira si ton métabolisme est rapide ou lent.`,
    `Estimated expenditure ~${n.tdee} kcal. Start at ${n.kcal} kcal (${n.adjustPct > 0 ? '+' : ''}${n.adjustPct}%). The app recalibrates every 2 weeks from your real weight: no formula is exact for one person. That recalibration tells whether your metabolism runs fast or slow.`) },
  { title: l('Macros', 'Macros'), text: l(
    `Protéines ${n.protein} g pour garder et construire le muscle${p.phase === 'SEC' ? ' (plus haut en sèche)' : ''}, lipides ${n.fat} g pour les hormones, glucides ${n.carbs} g pour l’énergie des séances.`,
    `Protein ${n.protein} g to keep and build muscle${p.phase === 'SEC' ? ' (higher when cutting)' : ''}, fat ${n.fat} g for hormones, carbs ${n.carbs} g to fuel sessions.`) }]
  const sig: Record<string, L> = {
    waist: l('Tour de taille ≥ moitié de ta taille : priorité à la baisse du tour de taille (cardio facile, sommeil, stress).', 'Waist ≥ half your height: priority on bringing the waist down (easy cardio, sleep, stress).'),
    swelling: l('Gonflements signalés : surveille le sel, bois régulièrement, bouge les mollets. Gonflement d’un seul côté, douloureux ou persistant : vois un médecin.', 'Swelling reported: watch salt, drink regularly, move your calves. One-sided, painful or lasting swelling: see a doctor.'),
    stress: l('Stress ou sommeil difficiles : déficit plus doux et routine de récupération le soir.', 'Stress or poor sleep: gentler deficit and an evening recovery routine.'),
    lipids: l('Cholestérol à surveiller : plus de fibres, moins de graisses saturées. À voir avec ton médecin.', 'Cholesterol to watch: more fibre, less saturated fat. Discuss with your doctor.'),
    glucose: l('Glycémie à surveiller : pauses actives après les repas, glucides surtout autour des séances. À voir avec ton médecin.', 'Blood sugar to watch: active breaks after meals, carbs mostly around sessions. Discuss with your doctor.'),
    bp: l('Tension élevée : évite de bloquer ta respiration sur les charges lourdes. À voir avec ton médecin.', 'High blood pressure: avoid holding your breath on heavy lifts. Discuss with your doctor.'),
    vitD: l('Vitamine D basse : soleil et alimentation, supplément à voir avec ton médecin.', 'Low vitamin D: sunlight and food, supplement to discuss with your doctor.'),
    iron: l('Ferritine basse : aliments riches en fer. À voir avec ton médecin.', 'Low ferritin: iron-rich foods. Discuss with your doctor.'),
  }
  for (const s of p.signals) if (sig[s]) out.push({ title: l('Signal santé', 'Health signal'), text: sig[s] })
  return out
}

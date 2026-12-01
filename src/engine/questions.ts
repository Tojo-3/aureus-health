// Définition du questionnaire d'onboarding (voir le document de conception, section « Le questionnaire »).
// Chaque question a une clé stable : le moteur de profil lira ces clés.

export type L = { fr: string; en: string }
export type Answers = Record<string, unknown>
export interface Option { value: string; label: L; hint?: L }
export interface NumField { key: string; label: L; unit: string; min: number; max: number; step?: number }

interface Base {
  id: string
  block: number
  title: L
  help?: L
  skippable?: boolean
  when?: (a: Answers) => boolean
}
export type Question =
  | (Base & { type: 'single'; options: Option[] })
  | (Base & { type: 'multi'; options: Option[]; max?: number; exclusive?: string })
  | (Base & { type: 'numbers'; fields: NumField[] })
  | (Base & { type: 'yesno' })

export const BLOCKS: L[] = [
  { fr: 'Sécurité', en: 'Safety' },
  { fr: 'Profil', en: 'Profile' },
  { fr: 'Historique', en: 'History' },
  { fr: 'Corps', en: 'Body' },
  { fr: 'Tests', en: 'Tests' },
  { fr: 'Quotidien', en: 'Daily life' },
  { fr: 'Nutrition', en: 'Nutrition' },
  { fr: 'Santé (facultatif)', en: 'Health (optional)' },
  { fr: 'Objectifs', en: 'Goals' },
  { fr: 'Logistique', en: 'Logistics' },
]

const o = (value: string, fr: string, en: string, hint?: L): Option => ({ value, label: { fr, en }, hint })
const scale5 = (lo: L, hi: L): Option[] => [1, 2, 3, 4, 5].map((n) => ({
  value: String(n),
  label: { fr: String(n), en: String(n) },
  hint: n === 1 ? lo : n === 5 ? hi : undefined,
}))
const isGymGoer = (a: Answers) => ['6m-3y', '3y+'].includes(String(a.experience))
const isFemale = (a: Answers) => a.sex === 'F'

export const QUESTIONS: Question[] = [
  // Bloc 0 — sécurité (questions reformulées, inspirées des questionnaires de pré-activité)
  { id: 'safety_heart', block: 0, type: 'yesno', title: { fr: 'Un médecin t’a-t-il déjà parlé d’un problème cardiaque ou de tension trop élevée ?', en: 'Has a doctor ever told you about a heart problem or high blood pressure?' } },
  { id: 'safety_chest', block: 0, type: 'yesno', title: { fr: 'As-tu des douleurs dans la poitrine, au repos ou à l’effort ?', en: 'Do you get chest pain, at rest or during effort?' } },
  { id: 'safety_faint', block: 0, type: 'yesno', title: { fr: 'As-tu eu des vertiges forts ou perdu connaissance dans les 12 derniers mois ?', en: 'Have you had strong dizziness or fainted in the last 12 months?' } },
  { id: 'safety_chronic', block: 0, type: 'yesno', title: { fr: 'As-tu une maladie chronique suivie par un médecin (diabète, asthme, autre) ?', en: 'Do you have a chronic condition followed by a doctor (diabetes, asthma, other)?' } },
  { id: 'safety_pregnant', block: 0, type: 'yesno', title: { fr: 'Es-tu enceinte, ou as-tu accouché il y a moins de 6 mois ?', en: 'Are you pregnant, or did you give birth less than 6 months ago?' } },
  { id: 'safety_surgery', block: 0, type: 'yesno', title: { fr: 'As-tu eu une opération ou une blessure importante dans les 6 derniers mois ?', en: 'Have you had surgery or a serious injury in the last 6 months?' } },

  // Bloc 1 — profil
  { id: 'sex', block: 1, type: 'single', title: { fr: 'Ton sexe biologique', en: 'Your biological sex' }, help: { fr: 'Sert aux formules de calories et de taux de gras.', en: 'Used for calorie and body-fat formulas.' }, options: [o('M', 'Homme', 'Male'), o('F', 'Femme', 'Female')] },
  { id: 'basics', block: 1, type: 'numbers', title: { fr: 'Âge, taille et poids', en: 'Age, height and weight' }, fields: [
    { key: 'age', label: { fr: 'Âge', en: 'Age' }, unit: '', min: 16, max: 90 },
    { key: 'heightCm', label: { fr: 'Taille', en: 'Height' }, unit: 'cm', min: 130, max: 220 },
    { key: 'weightKg', label: { fr: 'Poids', en: 'Weight' }, unit: 'kg', min: 35, max: 250, step: 0.1 },
  ] },
  { id: 'girths', block: 1, type: 'numbers', skippable: true, title: { fr: 'Tours de taille et de cou', en: 'Waist and neck' }, help: { fr: 'Mètre ruban, sans serrer. Taille : au niveau du nombril, ventre relâché. Cou : juste sous la pomme d’Adam.', en: 'Tape measure, not tight. Waist: at the navel, belly relaxed. Neck: just below the larynx.' }, fields: [
    { key: 'waistCm', label: { fr: 'Tour de taille', en: 'Waist' }, unit: 'cm', min: 50, max: 200, step: 0.5 },
    { key: 'neckCm', label: { fr: 'Tour de cou', en: 'Neck' }, unit: 'cm', min: 25, max: 60, step: 0.5 },
  ] },
  { id: 'hip', block: 1, type: 'numbers', skippable: true, when: isFemale, title: { fr: 'Tour de hanches', en: 'Hips' }, help: { fr: 'Au point le plus large des fesses.', en: 'At the widest point of the hips.' }, fields: [
    { key: 'hipCm', label: { fr: 'Tour de hanches', en: 'Hips' }, unit: 'cm', min: 60, max: 200, step: 0.5 },
  ] },
  { id: 'frame', block: 1, type: 'numbers', skippable: true, title: { fr: 'Poignet et bras', en: 'Wrist and arm' }, help: { fr: 'Poignet : juste au-dessus de l’os. Bras : biceps contracté, au plus large.', en: 'Wrist: just above the bone. Arm: flexed biceps, widest point.' }, fields: [
    { key: 'wristCm', label: { fr: 'Poignet', en: 'Wrist' }, unit: 'cm', min: 12, max: 25, step: 0.5 },
    { key: 'armCm', label: { fr: 'Bras contracté', en: 'Flexed arm' }, unit: 'cm', min: 20, max: 55, step: 0.5 },
  ] },
  { id: 'silhouette', block: 1, type: 'single', skippable: true, title: { fr: 'Quelle silhouette te ressemble le plus ?', en: 'Which silhouette looks most like you?' }, help: { fr: 'Utilisée si tu n’as pas pris tes mesures.', en: 'Used if you skipped the measurements.' }, options: [
    o('1', 'Très fin, peu de muscle', 'Very lean, little muscle'), o('2', 'Fin et sec', 'Lean'), o('3', 'Athlétique, abdos visibles', 'Athletic, visible abs'),
    o('4', 'Normal, un peu de ventre', 'Average, a bit of belly'), o('5', 'Ventre marqué', 'Clear belly'), o('6', 'Surpoids important', 'Significant excess weight'),
  ] },

  // Bloc 2 — historique
  { id: 'experience', block: 2, type: 'single', title: { fr: 'Ton expérience de l\u2019entraînement', en: 'Your training experience' }, help: { fr: 'On compte comme « régulier » au moins 2 séances par semaine (muscu, sport, course…), sans longue pause.', en: 'Count as "regular" at least 2 sessions a week (gym, sport, running…), without long breaks.' }, options: [
    o('none', 'Débutant complet', 'Complete beginner', { fr: 'Jamais entraîné régulièrement, ou seulement de temps en temps', en: 'Never trained regularly, or only now and then' }),
    o('<6m', 'Je m\u2019entraîne depuis moins de 6 mois', 'Training for less than 6 months', { fr: 'J\u2019ai commencé récemment', en: 'I started recently' }),
    o('6m-3y', 'Je m\u2019entraîne depuis 6 mois à 3 ans', 'Training for 6 months to 3 years', { fr: 'Je connais les exercices de base', en: 'I know the basic exercises' }),
    o('3y+', 'Je m\u2019entraîne depuis plus de 3 ans', 'Training for more than 3 years', { fr: 'Pratique régulière et installée', en: 'Long-standing regular practice' }),
    o('stopped', 'Je m\u2019entraînais, mais j\u2019ai arrêté', 'I used to train but stopped', { fr: 'Pause de 6 mois ou plus : on reprend en douceur, les acquis reviennent vite', en: 'Break of 6 months or more: we restart gently, gains come back fast' }),
  ] },
  { id: 'trainingTypes', block: 2, type: 'multi', title: { fr: 'Quel type d’entraînement connais-tu ?', en: 'Which kinds of training do you know?' }, exclusive: 'none', options: [
    o('weights', 'Musculation', 'Weight training'), o('bodyweight', 'Poids du corps', 'Bodyweight'), o('cardio', 'Course / cardio', 'Running / cardio'),
    o('combat', 'Sports de combat', 'Combat sports'), o('team', 'Sports collectifs', 'Team sports'), o('parkour', 'Parkour / freerun', 'Parkour / freerun'),
    o('yoga', 'Yoga / souplesse', 'Yoga / flexibility'), o('none', 'Aucun', 'None'),
  ] },
  { id: 'sports', block: 2, type: 'multi', skippable: true, title: { fr: 'Sports pratiqués avant ou maintenant', en: 'Sports you did or do' }, help: { fr: 'Aide à estimer ta tendance de fibres (explosif ou endurant).', en: 'Helps estimate your fibre tendency (explosive or enduring).' }, options: [
    o('sprint', 'Sprint / athlétisme', 'Sprinting / track'), o('jump', 'Sauts (basket, volley…)', 'Jumping (basketball, volleyball…)'), o('endurance', 'Endurance (fond, vélo, natation)', 'Endurance (distance, cycling, swimming)'),
    o('combat', 'Combat', 'Combat'), o('football', 'Football / rugby', 'Football / rugby'), o('gymnastics', 'Gym / acrobatie', 'Gymnastics / acrobatics'), o('other', 'Autre', 'Other'),
  ] },
  { id: 'loads', block: 2, type: 'numbers', skippable: true, when: isGymGoer, title: { fr: 'Tes charges actuelles (8 reps propres)', en: 'Your current loads (8 clean reps)' }, fields: [
    { key: 'squatKg', label: { fr: 'Squat', en: 'Squat' }, unit: 'kg', min: 0, max: 400, step: 2.5 },
    { key: 'benchKg', label: { fr: 'Développé couché', en: 'Bench press' }, unit: 'kg', min: 0, max: 300, step: 2.5 },
    { key: 'rowKg', label: { fr: 'Rowing', en: 'Row' }, unit: 'kg', min: 0, max: 300, step: 2.5 },
  ] },

  // Bloc 3 — corps
  { id: 'injuries', block: 3, type: 'multi', exclusive: 'none', title: { fr: 'Douleurs ou blessures, actuelles ou passées', en: 'Pain or injuries, current or past' }, options: [
    o('none', 'Aucune', 'None'), o('neck', 'Cou', 'Neck'), o('shoulder', 'Épaule', 'Shoulder'), o('elbow', 'Coude', 'Elbow'), o('wrist', 'Poignet', 'Wrist'),
    o('back', 'Bas du dos', 'Lower back'), o('hip', 'Hanche', 'Hip'), o('knee', 'Genou', 'Knee'), o('ankle', 'Cheville', 'Ankle'),
  ] },
  { id: 'painEffort', block: 3, type: 'yesno', when: (a) => Array.isArray(a.injuries) && !(a.injuries as string[]).includes('none') && (a.injuries as string[]).length > 0, title: { fr: 'Une de ces douleurs augmente-t-elle à l’effort ?', en: 'Does any of this pain get worse with effort?' }, help: { fr: 'Si oui, les exercices concernés sont exclus et un avis de kiné est conseillé.', en: 'If yes, related exercises are excluded and a physio check is advised.' } },
  { id: 'mobToes', block: 3, type: 'single', skippable: true, title: { fr: 'Test : jambes tendues, peux-tu toucher tes orteils ?', en: 'Test: legs straight, can you touch your toes?' }, options: [o('yes', 'Oui', 'Yes'), o('partial', 'Presque', 'Almost'), o('no', 'Non', 'No')] },
  { id: 'mobSquat', block: 3, type: 'single', skippable: true, title: { fr: 'Test : squat profond, talons au sol, dos droit ?', en: 'Test: deep squat, heels down, back straight?' }, options: [o('yes', 'Oui', 'Yes'), o('partial', 'Presque', 'Almost'), o('no', 'Non', 'No')] },
  { id: 'mobOverhead', block: 3, type: 'single', skippable: true, title: { fr: 'Test : dos au mur, bras tendus au-dessus de la tête, mains touchent le mur ?', en: 'Test: back to a wall, arms straight overhead, hands touch the wall?' }, options: [o('yes', 'Oui', 'Yes'), o('partial', 'Presque', 'Almost'), o('no', 'Non', 'No')] },
  { id: 'mobRotation', block: 3, type: 'single', skippable: true, title: { fr: 'Test : assis, tourner le buste pour voir derrière toi, sans douleur ?', en: 'Test: seated, turn your torso to look behind you, pain-free?' }, options: [o('yes', 'Oui', 'Yes'), o('partial', 'Presque', 'Almost'), o('no', 'Non', 'No')] },

  // Bloc 4 — tests physiques
  { id: 'tests', block: 4, type: 'numbers', skippable: true, title: { fr: 'Tests de forme', en: 'Fitness tests' }, help: { fr: 'Échauffe-toi 5 min. Pompes : max propres (genoux au sol si besoin). Squats : en 60 s. Planche : tenue en secondes. Saut : en longueur sans élan.', en: 'Warm up 5 min. Push-ups: clean max (knees down if needed). Squats: in 60 s. Plank: hold in seconds. Jump: standing long jump.' }, fields: [
    { key: 'pushups', label: { fr: 'Pompes', en: 'Push-ups' }, unit: 'reps', min: 0, max: 150 },
    { key: 'squats60', label: { fr: 'Squats en 60 s', en: 'Squats in 60 s' }, unit: 'reps', min: 0, max: 120 },
    { key: 'plankSec', label: { fr: 'Planche', en: 'Plank' }, unit: 's', min: 0, max: 900 },
    { key: 'broadJumpCm', label: { fr: 'Saut en longueur', en: 'Standing long jump' }, unit: 'cm', min: 0, max: 400 },
  ] },
  { id: 'reps80', block: 4, type: 'numbers', skippable: true, when: isGymGoer, title: { fr: 'Test de fibres (avancé, avec partenaire)', en: 'Fibre test (advanced, with a spotter)' }, help: { fr: 'Sur un exercice maîtrisé, à 80 % de ta charge max : nombre de reps propres. Moins de 7 : plutôt fibres rapides ; plus de 12 : plutôt lentes. Estimation approximative.', en: 'On a lift you master, at 80% of your max: clean reps. Under 7: rather fast-twitch; over 12: rather slow-twitch. Rough estimate.' }, fields: [
    { key: 'reps', label: { fr: 'Reps à 80 %', en: 'Reps at 80%' }, unit: 'reps', min: 1, max: 30 },
  ] },

  // Bloc 5 — quotidien
  { id: 'sitting', block: 5, type: 'single', title: { fr: 'Combien d’heures es-tu assis par jour ?', en: 'How many hours do you sit per day?' }, options: [o('<4', 'Moins de 4 h', 'Under 4 h'), o('4-8', '4 à 8 h', '4 to 8 h'), o('8-12', '8 à 12 h', '8 to 12 h'), o('12+', 'Plus de 12 h', 'Over 12 h')] },
  { id: 'steps', block: 5, type: 'single', skippable: true, title: { fr: 'Ton activité hors entraînement', en: 'Your activity outside training' }, options: [o('low', 'Moins de 5 000 pas', 'Under 5,000 steps'), o('mid', '5 000 à 10 000 pas', '5,000 to 10,000 steps'), o('high', 'Plus de 10 000 pas', 'Over 10,000 steps'), o('physical', 'Métier physique', 'Physical job')] },
  { id: 'sleep', block: 5, type: 'numbers', title: { fr: 'Sommeil moyen par nuit', en: 'Average sleep per night' }, fields: [{ key: 'hours', label: { fr: 'Heures', en: 'Hours' }, unit: 'h', min: 3, max: 12, step: 0.5 }] },
  { id: 'sleepQuality', block: 5, type: 'single', title: { fr: 'Qualité de ton sommeil', en: 'Your sleep quality' }, options: scale5({ fr: 'Mauvaise', en: 'Poor' }, { fr: 'Excellente', en: 'Excellent' }) },
  { id: 'stress', block: 5, type: 'single', title: { fr: 'Ton stress ces 4 dernières semaines', en: 'Your stress over the last 4 weeks' }, options: scale5({ fr: 'Très bas', en: 'Very low' }, { fr: 'Très élevé', en: 'Very high' }) },
  { id: 'swelling', block: 5, type: 'single', skippable: true, title: { fr: 'Gonflements (chevilles, visage) ou jambes lourdes ?', en: 'Swelling (ankles, face) or heavy legs?' }, options: [o('never', 'Jamais', 'Never'), o('sometimes', 'Parfois', 'Sometimes'), o('often', 'Souvent', 'Often')] },

  // Bloc 6 — nutrition
  { id: 'meals', block: 6, type: 'single', title: { fr: 'Combien de repas par jour ?', en: 'How many meals per day?' }, options: [o('2', '2 ou moins', '2 or fewer'), o('3', '3', '3'), o('4', '4', '4'), o('5', '5 ou plus', '5 or more')] },
  { id: 'cooking', block: 6, type: 'single', title: { fr: 'Tu cuisines toi-même ?', en: 'Do you cook for yourself?' }, options: [o('always', 'Presque toujours', 'Almost always'), o('sometimes', 'Parfois', 'Sometimes'), o('rarely', 'Rarement', 'Rarely')] },
  { id: 'diet', block: 6, type: 'multi', exclusive: 'none', title: { fr: 'Régime ou exclusions', en: 'Diet or exclusions' }, options: [
    o('none', 'Aucun', 'None'), o('vegetarian', 'Végétarien', 'Vegetarian'), o('vegan', 'Végan', 'Vegan'), o('halal', 'Halal', 'Halal'),
    o('noPork', 'Sans porc', 'No pork'), o('lactose', 'Sans lactose', 'Lactose-free'), o('gluten', 'Sans gluten', 'Gluten-free'), o('nuts', 'Sans fruits à coque', 'Nut-free'),
  ] },
  { id: 'water', block: 6, type: 'single', skippable: true, title: { fr: 'Eau bue par jour', en: 'Water per day' }, options: [o('<1', 'Moins de 1 L', 'Under 1 L'), o('1-2', '1 à 2 L', '1 to 2 L'), o('2+', 'Plus de 2 L', 'Over 2 L')] },
  { id: 'alcohol', block: 6, type: 'single', skippable: true, title: { fr: 'Alcool', en: 'Alcohol' }, options: [o('never', 'Jamais', 'Never'), o('occasionally', 'Occasionnellement', 'Occasionally', { fr: 'Quelques fois par mois, en soirée ou en événement', en: 'A few times a month, at parties or events' }), o('weekly', 'Quelques verres par semaine', 'A few drinks a week'), o('daily', 'Presque tous les jours', 'Almost daily')] },
  { id: 'junk', block: 6, type: 'single', skippable: true, title: { fr: 'Sucreries et aliments transformés', en: 'Sweets and processed food' }, options: [o('rare', 'Rarement', 'Rarely'), o('weekly', 'Quelques fois par semaine', 'A few times a week'), o('daily', 'Tous les jours', 'Daily')] },
  { id: 'weightTendency', block: 6, type: 'single', skippable: true, title: { fr: 'Ton ressenti : prendre du poids, c’est…', en: 'How it feels: gaining weight is…' }, options: [o('hard', 'Très difficile', 'Very hard'), o('normal', 'Normal', 'Normal'), o('easy', 'Très facile', 'Very easy')] },

  // Bloc 7 — santé avancée (tout facultatif)
  { id: 'blood', block: 7, type: 'numbers', skippable: true, title: { fr: 'Prise de sang récente', en: 'Recent blood test' }, help: { fr: 'Remplis seulement ce que tu as. Ces valeurs servent à prioriser des conseils, jamais à poser un diagnostic.', en: 'Fill in only what you have. These values only prioritise advice, never diagnose.' }, fields: [
    { key: 'cholTotal', label: { fr: 'Cholestérol total', en: 'Total cholesterol' }, unit: 'g/L', min: 0.5, max: 5, step: 0.01 },
    { key: 'ldl', label: { fr: 'LDL', en: 'LDL' }, unit: 'g/L', min: 0.2, max: 4, step: 0.01 },
    { key: 'hdl', label: { fr: 'HDL', en: 'HDL' }, unit: 'g/L', min: 0.1, max: 2, step: 0.01 },
    { key: 'glucose', label: { fr: 'Glycémie à jeun', en: 'Fasting glucose' }, unit: 'g/L', min: 0.4, max: 4, step: 0.01 },
    { key: 'ferritin', label: { fr: 'Ferritine', en: 'Ferritin' }, unit: 'µg/L', min: 1, max: 2000 },
    { key: 'vitD', label: { fr: 'Vitamine D', en: 'Vitamin D' }, unit: 'ng/mL', min: 1, max: 200 },
  ] },
  { id: 'vitals', block: 7, type: 'numbers', skippable: true, title: { fr: 'Tension et pouls au repos', en: 'Blood pressure and resting pulse' }, fields: [
    { key: 'sys', label: { fr: 'Tension haute', en: 'Systolic' }, unit: 'mmHg', min: 70, max: 250 },
    { key: 'dia', label: { fr: 'Tension basse', en: 'Diastolic' }, unit: 'mmHg', min: 40, max: 150 },
    { key: 'restHr', label: { fr: 'Pouls au repos', en: 'Resting pulse' }, unit: 'bpm', min: 30, max: 150 },
  ] },
  { id: 'measuredFat', block: 7, type: 'numbers', skippable: true, title: { fr: 'Taux de gras mesuré', en: 'Measured body fat' }, help: { fr: 'Balance à impédance, DEXA ou autre. Remplace l’estimation.', en: 'Smart scale, DEXA or other. Replaces the estimate.' }, fields: [
    { key: 'pct', label: { fr: 'Taux de gras', en: 'Body fat' }, unit: '%', min: 3, max: 60, step: 0.1 },
  ] },

  // Bloc 8 — objectifs
  { id: 'goal', block: 8, type: 'single', title: { fr: 'Quel corps vises-tu ?', en: 'What body are you aiming for?' }, options: [
    o('SEC', 'Sec / shredded', 'Lean / shredded', { fr: 'Taux de gras bas, définition max', en: 'Low body fat, max definition' }),
    o('RECOMP', 'Recomposition', 'Recomposition', { fr: 'Perdre du gras, gagner du muscle', en: 'Lose fat, gain muscle' }),
    o('MASSE', 'Masse', 'Mass', { fr: 'Volume musculaire, surplus contrôlé', en: 'Muscle size, controlled surplus' }),
    o('ATHL', 'Athlétique', 'Athletic', { fr: 'Puissance, mobilité, performance', en: 'Power, mobility, performance' }),
    o('ESTH', 'Esthétique', 'Aesthetic', { fr: 'Paraître musclé, sans viser la performance', en: 'Look muscular, no performance focus' }),
    o('SANTE', 'Santé et forme', 'Health and fitness', { fr: 'Bouger mieux, se sentir bien', en: 'Move better, feel good' }),
  ] },
  { id: 'target', block: 8, type: 'numbers', skippable: true, title: { fr: 'Une cible chiffrée ?', en: 'A numeric target?' }, help: { fr: 'Sert à calculer les délais proposés.', en: 'Used to compute the proposed timelines.' }, fields: [
    { key: 'weightKg', label: { fr: 'Poids visé', en: 'Target weight' }, unit: 'kg', min: 35, max: 250, step: 0.5 },
    { key: 'waistCm', label: { fr: 'Tour de taille visé', en: 'Target waist' }, unit: 'cm', min: 50, max: 200, step: 0.5 },
  ] },
  { id: 'priorities', block: 8, type: 'multi', max: 3, skippable: true, title: { fr: 'Zones prioritaires (3 max)', en: 'Priority areas (max 3)' }, options: [
    o('shoulders', 'Épaules', 'Shoulders'), o('chest', 'Pectoraux', 'Chest'), o('back', 'Dos', 'Back'), o('arms', 'Bras', 'Arms'),
    o('abs', 'Abdos', 'Abs'), o('glutes', 'Fessiers', 'Glutes'), o('legs', 'Jambes', 'Legs'), o('calves', 'Mollets', 'Calves'),
  ] },
  { id: 'skills', block: 8, type: 'multi', max: 3, skippable: true, title: { fr: 'Compétences à développer (3 max)', en: 'Skills to develop (max 3)' }, options: [
    o('speed', 'Courir plus vite', 'Run faster'), o('endurance', 'Endurance', 'Endurance'), o('jump', 'Détente', 'Jump higher'),
    o('parkour', 'Parkour / freerun', 'Parkour / freerun'), o('bone', 'Os solides', 'Stronger bones'), o('mobility', 'Mobilité / souplesse', 'Mobility / flexibility'), o('grip', 'Grip', 'Grip'),
  ] },

  // Bloc 9 — logistique
  { id: 'equipment', block: 9, type: 'multi', title: { fr: 'Où et avec quoi t’entraînes-tu ?', en: 'Where and with what do you train?' }, options: [
    o('gym', 'Salle de sport', 'Gym'), o('home0', 'Maison, sans matériel', 'Home, no equipment'), o('dumbbells', 'Haltères', 'Dumbbells'),
    o('bands', 'Élastiques', 'Bands'), o('pullup', 'Barre de traction', 'Pull-up bar'), o('outdoor', 'Extérieur (parc, spot)', 'Outdoors (park, spot)'), o('pool', 'Piscine', 'Pool'),
  ] },
  { id: 'daysMax', block: 9, type: 'single', title: { fr: 'Combien de jours par semaine au maximum ?', en: 'Max days per week?' }, options: ['2', '3', '4', '5', '6'].map((d) => o(d, `${d} jours`, `${d} days`)) },
  { id: 'minutesMax', block: 9, type: 'single', title: { fr: 'Durée maximale d’une séance', en: 'Max session length' }, options: ['30', '45', '60', '75', '90'].map((m) => o(m, `${m} min`, `${m} min`)) },
]

export function visibleQuestions(a: Answers): Question[] {
  return QUESTIONS.filter((q) => !q.when || q.when(a))
}

export function safetyFlag(a: Answers): boolean {
  return QUESTIONS.filter((q) => q.block === 0).some((q) => a[q.id] === true)
}

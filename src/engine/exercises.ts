// Bibliothèque d'exercices. Vidéo : public/media/exercises/<id>.mp4 (détectée automatiquement au build).
// Sans vidéo : la zone d'animation reste vide en attendant.
import type { L } from './questions'

export type Slot =
  | 'squat' | 'hinge' | 'lunge' | 'hpush' | 'vpush' | 'hpull' | 'vpull'
  | 'chest_iso' | 'side_delt' | 'rear_delt' | 'biceps' | 'triceps' | 'quad_iso' | 'ham_iso' | 'glute' | 'calf' | 'core'
  | 'power' | 'sprint' | 'landing' | 'ankle' | 'wrist' | 'grip' | 'tendon' | 'mob' | 'cardio' | 'conditioning' | 'routine'
export type Kind = 'heavy' | 'mod' | 'iso' | 'power' | 'hold' | 'cardio' | 'mob' | 'skill'
export type Muscle = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'quads' | 'hams' | 'glutes' | 'calves' | 'core' | 'forearms' | 'full'
// none = rien ; box = marche, chaise, banc de parc ; bar = barre de traction / barres de parc ; outdoor = spot extérieur
export type Eq = 'none' | 'box' | 'db' | 'bar' | 'band' | 'barbell' | 'bench' | 'cable' | 'machine' | 'kb' | 'cardio' | 'outdoor' | 'pool'
export type Joint = 'neck' | 'shoulder' | 'elbow' | 'wrist' | 'back' | 'hip' | 'knee' | 'ankle'
export type Unit = 'reps' | 'sec' | 'min' | 'm'

export interface Exercise {
  id: string
  name: L
  slot: Slot
  kind: Kind
  muscles: Muscle[]
  eq: Eq[]
  lvl: 1 | 2 | 3
  stress?: Joint[]
  unit?: Unit
  uni?: boolean
  cues: L[]
}

const c = (fr: string, en: string): L => ({ fr, en })
const x = (id: string, fr: string, en: string, slot: Slot, kind: Kind, muscles: Muscle[], eq: Eq[], lvl: 1 | 2 | 3,
  stress: Joint[], cues: L[], opt: { unit?: Unit; uni?: boolean } = {}): Exercise => ({ id, name: { fr, en }, slot, kind, muscles, eq, lvl, stress, cues, ...opt })

export const EXERCISES: Exercise[] = [
  // ——— Squat
  x('back-squat', 'Squat barre', 'Barbell back squat', 'squat', 'heavy', ['quads', 'glutes', 'core'], ['barbell'], 2, ['knee', 'back'], [
    c('Pieds largeur d’épaules, genoux dans l’axe des pieds.', 'Feet shoulder-width, knees tracking over toes.'),
    c('Gaine avant de descendre, garde la poitrine haute.', 'Brace before descending, keep the chest up.')]),
  x('front-squat', 'Squat avant', 'Front squat', 'squat', 'heavy', ['quads', 'core', 'glutes'], ['barbell'], 3, ['knee', 'wrist'], [
    c('Coudes hauts, barre posée sur les épaules.', 'Elbows high, bar resting on the shoulders.'),
    c('Buste vertical, descends entre les talons.', 'Upright torso, sit down between your heels.')]),
  x('hack-squat', 'Hack squat', 'Hack squat', 'squat', 'heavy', ['quads', 'glutes'], ['machine'], 1, ['knee'], [
    c('Dos collé au dossier, pieds au milieu de la plateforme.', 'Back flat on the pad, feet mid-platform.'),
    c('Descends contrôlé, ne verrouille pas les genoux en haut.', 'Lower under control, don’t lock the knees at the top.')]),
  x('leg-press', 'Presse à cuisses', 'Leg press', 'squat', 'heavy', ['quads', 'glutes'], ['machine'], 1, ['knee'], [
    c('Bas du dos collé au siège tout le long.', 'Lower back stays on the seat throughout.'),
    c('Descends jusqu’à ~90° aux genoux, pousse avec tout le pied.', 'Lower to ~90° at the knee, push through the whole foot.')]),
  x('goblet-squat', 'Squat gobelet', 'Goblet squat', 'squat', 'mod', ['quads', 'glutes', 'core'], ['db'], 1, ['knee'], [
    c('Haltère contre la poitrine, coudes entre les genoux en bas.', 'Dumbbell at the chest, elbows inside the knees at the bottom.'),
    c('Talons au sol, descends aussi bas que le dos reste neutre.', 'Heels down, go as deep as your back stays neutral.')]),
  x('bw-squat', 'Squat poids du corps', 'Bodyweight squat', 'squat', 'mod', ['quads', 'glutes'], ['none'], 1, ['knee'], [
    c('Bras devant pour l’équilibre, poids sur le milieu du pied.', 'Arms forward for balance, weight mid-foot.'),
    c('Tempo 3 s en descente pour le rendre plus dur.', 'Use a 3 s descent to make it harder.')]),
  x('box-squat', 'Squat sur boîte', 'Box squat', 'squat', 'mod', ['quads', 'glutes'], ['box'], 1, ['knee'], [
    c('Touche la boîte sans t’y affaler, puis remonte.', 'Touch the box without collapsing onto it, then stand.'),
    c('Idéal pour apprendre la profondeur et protéger les genoux.', 'Great to learn depth and spare the knees.')]),
  x('pistol-squat', 'Pistol squat (progression)', 'Pistol squat (progression)', 'squat', 'mod', ['quads', 'glutes', 'core'], ['none'], 3, ['knee'], [
    c('Commence assis sur une boîte, une jambe tendue devant.', 'Start by sitting down to a box, one leg out front.'),
    c('Genou dans l’axe, talon au sol.', 'Knee in line, heel down.')], { uni: true }),
  x('shrimp-squat', 'Squat crevette', 'Shrimp squat', 'squat', 'mod', ['quads', 'glutes'], ['none'], 2, ['knee'], [
    c('Tiens le pied arrière, pose le genou arrière doucement.', 'Hold the rear foot, touch the back knee down softly.'),
    c('Buste penché, poids sur la jambe avant.', 'Lean the torso, weight on the front leg.')], { uni: true }),

  // ——— Charnière de hanche
  x('trap-bar-deadlift', 'Soulevé de terre trap bar', 'Trap bar deadlift', 'hinge', 'heavy', ['quads', 'glutes', 'hams', 'back'], ['barbell'], 1, [], [
    c('Au centre de la barre hexagonale, dos neutre, pousse le sol.', 'Stand inside the hex bar, neutral back, push the floor away.'),
    c('Plus facile à apprendre et plus doux pour le dos que la barre droite.', 'Easier to learn and kinder to the back than a straight bar.')]),
  x('deadlift', 'Soulevé de terre', 'Deadlift', 'hinge', 'heavy', ['hams', 'glutes', 'back'], ['barbell'], 2, ['back'], [
    c('Barre contre les tibias, dos neutre, épaules au-dessus de la barre.', 'Bar against the shins, neutral back, shoulders over the bar.'),
    c('Pousse le sol avec les jambes, la barre frôle le corps.', 'Push the floor away, keep the bar close.')]),
  x('rdl', 'Soulevé de terre roumain', 'Romanian deadlift', 'hinge', 'heavy', ['hams', 'glutes', 'back'], ['barbell'], 2, ['back'], [
    c('Genoux légèrement fléchis, hanches qui reculent.', 'Soft knees, hips travel back.'),
    c('Descends jusqu’à l’étirement des ischios, dos plat.', 'Lower until the hamstrings stretch, back flat.')]),
  x('db-rdl', 'Roumain aux haltères', 'Dumbbell Romanian deadlift', 'hinge', 'mod', ['hams', 'glutes'], ['db'], 1, ['back'], [
    c('Haltères le long des cuisses, hanches vers l’arrière.', 'Dumbbells along the thighs, hips back.'),
    c('Remonte en serrant les fessiers.', 'Squeeze the glutes to stand up.')]),
  x('single-leg-rdl', 'Roumain une jambe', 'Single-leg RDL', 'hinge', 'mod', ['hams', 'glutes', 'core'], ['none'], 2, [], [
    c('Bassin de face, la jambe arrière monte en ligne avec le dos.', 'Hips square, the rear leg rises in line with the back.'),
    c('Excellent pour l’équilibre et les chevilles.', 'Great for balance and ankles.')], { uni: true }),
  x('kb-swing', 'Swing kettlebell', 'Kettlebell swing', 'hinge', 'power', ['glutes', 'hams', 'core'], ['kb'], 2, ['back'], [
    c('C’est une charnière, pas un squat : les hanches propulsent.', 'It’s a hinge, not a squat: the hips drive it.'),
    c('Gainage fort en haut, bras détendus.', 'Hard brace at the top, relaxed arms.')]),
  x('clean-press', 'Épaulé-jeté (clean & press)', 'Clean and press', 'hinge', 'power', ['full', 'shoulders', 'glutes'], ['barbell'], 3, ['back', 'shoulder', 'wrist'], [
    c('Extension explosive des hanches, puis passe les coudes sous la barre.', 'Explode through the hips, then whip the elbows under.'),
    c('Peu de reps, technique parfaite.', 'Low reps, perfect technique.')]),
  x('back-extension', 'Extension lombaire', 'Back extension', 'hinge', 'mod', ['back', 'glutes', 'hams'], ['none'], 1, [], [
    c('Au sol (superman) ou sur banc à lombaires.', 'On the floor (superman) or a back-extension bench.'),
    c('Monte sans cambrer à l’excès, serre les fessiers.', 'Rise without over-arching, squeeze the glutes.')]),

  // ——— Fentes / unilatéral
  x('bulgarian-split-squat', 'Fente bulgare', 'Bulgarian split squat', 'lunge', 'mod', ['quads', 'glutes'], ['box'], 2, ['knee'], [
    c('Pied arrière posé sur un banc, buste légèrement penché.', 'Rear foot on a bench, torso slightly forward.'),
    c('Descends droit, genou avant dans l’axe.', 'Drop straight down, front knee in line.')], { uni: true }),
  x('reverse-lunge', 'Fente arrière', 'Reverse lunge', 'lunge', 'mod', ['quads', 'glutes'], ['none'], 1, ['knee'], [
    c('Recule d’un grand pas, genou arrière près du sol.', 'Step back long, rear knee near the floor.'),
    c('Plus doux pour les genoux que la fente avant.', 'Easier on the knees than a forward lunge.')], { uni: true }),
  x('barbell-lunge', 'Fente à la barre', 'Barbell lunge', 'lunge', 'mod', ['quads', 'glutes'], ['barbell'], 2, ['knee'], [
    c('Barre sur le haut du dos, pas assez long pour un tibia vertical.', 'Bar on the upper back, step long enough for a vertical shin.'),
    c('Pousse dans le talon avant pour remonter.', 'Drive through the front heel to rise.')], { uni: true }),
  x('lateral-lunge', 'Fente latérale', 'Lateral lunge', 'lunge', 'mod', ['quads', 'glutes'], ['none'], 1, ['knee'], [
    c('Assieds-toi sur une hanche, l’autre jambe reste tendue.', 'Sit into one hip, the other leg stays straight.'),
    c('Travaille adducteurs et mobilité de hanche.', 'Trains adductors and hip mobility.')], { uni: true }),
  x('barbell-split-squat', 'Split squat à la barre', 'Barbell split squat', 'lunge', 'mod', ['quads', 'glutes'], ['barbell'], 2, ['knee'], [
    c('Pieds décalés, descends droit sans bouger les pieds.', 'Staggered stance, drop straight down without moving the feet.'),
    c('Genou arrière près du sol, buste droit.', 'Rear knee near the floor, upright torso.')], { uni: true }),
  x('step-up', 'Montée sur banc', 'Step-up', 'lunge', 'mod', ['quads', 'glutes'], ['box'], 1, ['knee'], [
    c('Pied entier sur la marche, pousse avec la jambe du haut.', 'Whole foot on the step, push with the top leg.'),
    c('Ne t’aide pas avec la jambe du bas.', 'Don’t push off the bottom leg.')], { uni: true }),

  // ——— Poussée horizontale
  x('bench-press', 'Développé couché', 'Bench press', 'hpush', 'heavy', ['chest', 'triceps', 'shoulders'], ['barbell', 'bench'], 2, ['shoulder'], [
    c('Omoplates serrées, pieds ancrés au sol.', 'Shoulder blades pinched, feet planted.'),
    c('Barre au bas des pectoraux, coudes à ~45°.', 'Bar to the lower chest, elbows at ~45°.')]),
  x('db-bench', 'Développé couché haltères', 'Dumbbell bench press', 'hpush', 'heavy', ['chest', 'triceps', 'shoulders'], ['db', 'bench'], 1, ['shoulder'], [
    c('Descends les haltères sur les côtés de la poitrine.', 'Lower the dumbbells beside the chest.'),
    c('Remonte en rapprochant légèrement les haltères.', 'Press up, bringing them slightly together.')]),
  x('floor-press', 'Développé au sol', 'Floor press', 'hpush', 'mod', ['chest', 'triceps'], ['db'], 1, [], [
    c('Allongé au sol, les coudes touchent le sol doucement.', 'Lying on the floor, elbows touch down softly.'),
    c('Bonne option sans banc, douce pour les épaules.', 'Good bench-free option, easy on the shoulders.')]),
  x('incline-bench', 'Développé incliné barre', 'Incline bench press', 'hpush', 'heavy', ['chest', 'shoulders', 'triceps'], ['barbell', 'bench'], 2, ['shoulder'], [
    c('Banc à 30°, barre vers le haut des pectoraux.', 'Bench at 30°, bar to the upper chest.'),
    c('Cible le haut des pectoraux.', 'Targets the upper chest.')]),
  x('db-incline', 'Développé incliné haltères', 'Incline dumbbell press', 'hpush', 'mod', ['chest', 'shoulders', 'triceps'], ['db', 'bench'], 1, ['shoulder'], [
    c('Banc à 30°, omoplates serrées.', 'Bench at 30°, shoulder blades pinched.'),
    c('Amplitude complète, étire en bas.', 'Full range, stretch at the bottom.')]),
  x('machine-incline-press', 'Presse inclinée machine', 'Incline machine press', 'hpush', 'mod', ['chest', 'shoulders', 'triceps'], ['machine'], 1, [], [
    c('Poignées à hauteur du haut des pectoraux.', 'Handles level with the upper chest.'),
    c('Pousse sans décoller les épaules du dossier.', 'Press without lifting the shoulders off the pad.')]),
  x('pushup', 'Pompes', 'Push-up', 'hpush', 'mod', ['chest', 'triceps', 'shoulders', 'core'], ['none'], 1, ['wrist', 'shoulder'], [
    c('Corps gainé en planche, mains sous les épaules.', 'Body braced like a plank, hands under shoulders.'),
    c('Poitrine près du sol, coudes à ~45°.', 'Chest near the floor, elbows at ~45°.')]),
  x('knee-pushup', 'Pompes sur les genoux', 'Knee push-up', 'hpush', 'mod', ['chest', 'triceps'], ['none'], 1, ['wrist'], [
    c('Genoux au sol, corps aligné des genoux à la tête.', 'Knees down, body straight from knees to head.'),
    c('Première étape vers les pompes complètes.', 'First step toward full push-ups.')]),
  x('incline-pushup', 'Pompes inclinées', 'Incline push-up', 'hpush', 'mod', ['chest', 'triceps'], ['box'], 1, ['wrist'], [
    c('Mains sur un banc : plus c’est haut, plus c’est facile.', 'Hands on a bench: the higher, the easier.'),
    c('Étape avant les pompes au sol.', 'Step before floor push-ups.')]),
  x('close-pushup', 'Pompes serrées', 'Close-grip push-up', 'hpush', 'mod', ['triceps', 'chest'], ['none'], 2, ['wrist', 'elbow'], [
    c('Mains sous la poitrine, coudes près du corps.', 'Hands under the chest, elbows tight.'),
    c('Insiste sur les triceps.', 'Emphasises the triceps.')]),
  x('archer-pushup', 'Pompes archer', 'Archer push-up', 'hpush', 'mod', ['chest', 'triceps', 'shoulders'], ['none'], 3, ['wrist', 'shoulder'], [
    c('Un bras plie, l’autre reste tendu sur le côté.', 'One arm bends, the other stays straight out.'),
    c('Progression vers la pompe sur un bras.', 'Progression toward the one-arm push-up.')], { uni: true }),
  x('dips', 'Dips', 'Dips', 'hpush', 'mod', ['chest', 'triceps', 'shoulders'], ['bar'], 2, ['shoulder', 'elbow'], [
    c('Descends jusqu’à ~90° aux coudes, pas plus si l’épaule tire.', 'Lower to ~90° at the elbow, no deeper if the shoulder pulls.'),
    c('Épaules basses, loin des oreilles.', 'Shoulders down, away from the ears.')]),
  x('machine-chest-press', 'Presse pectoraux machine', 'Machine chest press', 'hpush', 'heavy', ['chest', 'triceps', 'shoulders'], ['machine'], 1, [], [
    c('Poignées à hauteur du milieu de la poitrine.', 'Handles level with mid-chest.'),
    c('Idéal pour pousser lourd en sécurité.', 'Great for pressing heavy safely.')]),
  x('band-chest-press', 'Développé élastique', 'Band chest press', 'hpush', 'mod', ['chest', 'triceps'], ['band'], 1, [], [
    c('Élastique dans le dos, pousse devant toi.', 'Band behind your back, press forward.'),
    c('Contrôle le retour.', 'Control the return.')]),

  // ——— Poussée verticale
  x('overhead-press', 'Développé militaire', 'Overhead press', 'vpush', 'heavy', ['shoulders', 'triceps', 'core'], ['barbell'], 2, ['shoulder', 'back'], [
    c('Fessiers et abdos serrés, ne cambre pas.', 'Glutes and abs tight, don’t arch.'),
    c('La tête passe devant la barre en haut.', 'Head moves through once the bar passes.')]),
  x('db-seated-press', 'Développé épaules assis', 'Seated dumbbell press', 'vpush', 'mod', ['shoulders', 'triceps'], ['db', 'bench'], 1, ['shoulder'], [
    c('Dos contre le dossier, coudes légèrement devant.', 'Back on the pad, elbows slightly forward.'),
    c('Descends à hauteur d’oreilles.', 'Lower to ear level.')]),
  x('db-standing-press', 'Développé épaules debout', 'Standing dumbbell press', 'vpush', 'mod', ['shoulders', 'triceps', 'core'], ['db'], 1, ['shoulder'], [
    c('Gainage fort, pas de cambrure.', 'Strong brace, no arching.'),
    c('Pousse au-dessus de la tête, biceps près des oreilles.', 'Press overhead, biceps near the ears.')]),
  x('arnold-press', 'Développé Arnold', 'Arnold press', 'vpush', 'mod', ['shoulders', 'triceps'], ['db'], 2, ['shoulder'], [
    c('Paumes vers toi en bas, tourne-les en poussant.', 'Palms facing you at the bottom, rotate as you press.'),
    c('Mouvement lent et fluide.', 'Slow, smooth rotation.')]),
  x('machine-shoulder-press', 'Presse épaules machine', 'Machine shoulder press', 'vpush', 'mod', ['shoulders', 'triceps'], ['machine'], 1, [], [
    c('Poignées à hauteur d’épaules.', 'Handles at shoulder height.'),
    c('Pousse sans verrouiller les coudes.', 'Press without locking the elbows.')]),
  x('pike-pushup', 'Pompes piquées', 'Pike push-up', 'vpush', 'mod', ['shoulders', 'triceps'], ['none'], 2, ['wrist', 'shoulder'], [
    c('Hanches hautes en V, la tête descend entre les mains.', 'Hips high in a V, head lowers between the hands.'),
    c('Pieds sur une boîte pour progresser vers l’équilibre.', 'Feet on a box to progress toward handstand.')]),
  x('band-press', 'Développé épaules élastique', 'Band overhead press', 'vpush', 'mod', ['shoulders', 'triceps'], ['band'], 1, [], [
    c('Debout sur l’élastique, pousse vers le haut.', 'Stand on the band, press up.'),
    c('Gainage serré.', 'Keep a tight brace.')]),

  // ——— Tirage horizontal
  x('barbell-row', 'Rowing barre', 'Barbell row', 'hpull', 'heavy', ['back', 'biceps'], ['barbell'], 2, ['back'], [
    c('Buste penché à ~45°, dos plat.', 'Torso at ~45°, flat back.'),
    c('Tire la barre vers le nombril, coudes le long du corps.', 'Pull to the navel, elbows close.')]),
  x('db-row', 'Rowing haltère un bras', 'One-arm dumbbell row', 'hpull', 'mod', ['back', 'biceps'], ['db'], 1, [], [
    c('Main et genou en appui, dos plat.', 'Hand and knee supported, back flat.'),
    c('Tire le coude vers la hanche.', 'Drive the elbow to the hip.')], { uni: true }),
  x('tbar-row', 'Rowing T-bar poitrine appuyée', 'Chest-supported T-bar row', 'hpull', 'heavy', ['back', 'biceps'], ['machine'], 1, [], [
    c('Poitrine contre le support, aucun élan.', 'Chest on the pad, no momentum.'),
    c('Serre les omoplates en haut.', 'Squeeze the shoulder blades at the top.')]),
  x('seated-cable-row', 'Tirage horizontal poulie', 'Seated cable row', 'hpull', 'mod', ['back', 'biceps'], ['cable'], 1, [], [
    c('Buste droit, tire vers le bas du ventre.', 'Upright torso, pull to the lower stomach.'),
    c('Laisse les omoplates s’ouvrir au retour.', 'Let the shoulder blades spread on the way back.')]),
  x('inverted-row', 'Rowing inversé', 'Inverted row', 'hpull', 'mod', ['back', 'biceps', 'core'], ['box'], 1, [], [
    c('Sous une barre basse ou une table solide, corps gainé.', 'Under a low bar or sturdy table, body braced.'),
    c('Plus les pieds avancent, plus c’est dur.', 'Walk the feet forward to make it harder.')]),
  x('towel-row', 'Rowing serviette à la porte', 'Door towel row', 'hpull', 'mod', ['back', 'biceps'], ['none'], 1, [], [
    c('Serviette passée autour d’une poignée de porte solide, corps penché en arrière.', 'Towel around a sturdy door handle, lean back.'),
    c('Tire la poitrine vers la porte, pieds plus près = plus dur.', 'Pull the chest to the door, feet closer = harder.')]),
  x('backpack-row', 'Rowing sac à dos', 'Backpack row', 'hpull', 'mod', ['back', 'biceps'], ['none'], 1, [], [
    c('Sac chargé (livres, bouteilles), buste penché, dos plat.', 'Loaded backpack (books, bottles), torso bent, flat back.'),
    c('Tire le sac vers le nombril.', 'Pull the bag to your navel.')]),
  x('band-row', 'Rowing élastique', 'Band row', 'hpull', 'mod', ['back', 'biceps'], ['band'], 1, [], [
    c('Élastique fixé devant toi, tire vers les côtes.', 'Band anchored in front, pull to the ribs.'),
    c('Pause 1 s en fin de mouvement.', 'Pause 1 s at the end.')]),

  // ——— Tirage vertical
  x('pullup', 'Tractions', 'Pull-up', 'vpull', 'heavy', ['back', 'biceps', 'core'], ['bar'], 2, ['shoulder', 'elbow'], [
    c('Pars bras tendus, épaules engagées.', 'Start from a dead hang, shoulders engaged.'),
    c('Menton au-dessus de la barre, descente contrôlée.', 'Chin over the bar, controlled descent.')]),
  x('weighted-pullup', 'Tractions lestées', 'Weighted pull-up', 'vpull', 'heavy', ['back', 'biceps'], ['bar'], 3, ['shoulder', 'elbow'], [
    c('À partir de 10 tractions propres.', 'Once you have 10 clean pull-ups.'),
    c('Même technique, charge modérée.', 'Same technique, moderate load.')]),
  x('negative-pullup', 'Tractions négatives', 'Negative pull-up', 'vpull', 'mod', ['back', 'biceps'], ['bar', 'box'], 1, ['elbow'], [
    c('Saute en position haute, descends en 4 à 5 s.', 'Jump to the top, lower over 4–5 s.'),
    c('Étape vers la première traction.', 'Step toward your first pull-up.')]),
  x('assisted-pullup', 'Tractions assistées', 'Assisted pull-up', 'vpull', 'mod', ['back', 'biceps'], ['machine'], 1, [], [
    c('Machine ou élastique sous les genoux.', 'Machine or a band under the knees.'),
    c('Réduis l’assistance chaque bloc.', 'Reduce the assistance every block.')]),
  x('lat-pulldown', 'Tirage vertical', 'Lat pulldown', 'vpull', 'mod', ['back', 'biceps'], ['cable'], 1, [], [
    c('Tire la barre vers le haut de la poitrine.', 'Pull the bar to the upper chest.'),
    c('Pas de balancier du buste.', 'No swinging the torso.')]),
  x('machine-pulldown', 'Tirage vertical machine', 'Machine pulldown', 'vpull', 'mod', ['back', 'biceps'], ['machine'], 1, [], [
    c('Cuisses bloquées, coudes vers les hanches.', 'Thighs locked in, elbows to the hips.'),
    c('Étire bien en haut.', 'Get a full stretch at the top.')]),
  x('band-pulldown', 'Tirage élastique à genoux', 'Kneeling band pulldown', 'vpull', 'mod', ['back', 'biceps'], ['band'], 1, [], [
    c('Élastique fixé en hauteur, tire les coudes vers les côtes.', 'Band anchored high, pull elbows to the ribs.'),
    c('Bonne option maison.', 'Good home option.')]),
  x('straight-arm-pulldown', 'Pull-over poulie bras tendus', 'Straight-arm pulldown', 'vpull', 'iso', ['back'], ['cable'], 1, [], [
    c('Bras presque tendus, descends la barre jusqu’aux cuisses.', 'Arms nearly straight, sweep the bar to the thighs.'),
    c('Isole le grand dorsal.', 'Isolates the lats.')]),

  // ——— Isolation haut du corps
  x('pec-fly', 'Écarté machine', 'Machine pec fly', 'chest_iso', 'iso', ['chest'], ['machine'], 1, ['shoulder'], [
    c('Coudes légèrement fléchis et fixes.', 'Elbows slightly bent and fixed.'),
    c('Serre 1 s quand les mains se rejoignent.', 'Squeeze 1 s when the hands meet.')]),
  x('db-fly', 'Écarté haltères', 'Dumbbell fly', 'chest_iso', 'iso', ['chest'], ['db', 'bench'], 1, ['shoulder'], [
    c('Ouvre jusqu’à l’étirement, sans douleur à l’épaule.', 'Open to a stretch, no shoulder pain.'),
    c('Charge légère, mouvement lent.', 'Light load, slow movement.')]),
  x('cable-fly', 'Écarté poulie haut-bas', 'High-to-low cable fly', 'chest_iso', 'iso', ['chest'], ['cable'], 1, [], [
    c('Poulies hautes, ramène les mains vers le bas devant les hanches.', 'High pulleys, bring the hands down in front of the hips.'),
    c('Cible le bas des pectoraux.', 'Targets the lower chest.')]),
  x('db-lateral-raise', 'Élévations latérales', 'Lateral raise', 'side_delt', 'iso', ['shoulders'], ['db'], 1, [], [
    c('Monte jusqu’à hauteur d’épaules, petits doigts légèrement hauts.', 'Raise to shoulder height, pinkies slightly up.'),
    c('Pas d’élan, descente lente.', 'No swinging, slow descent.')]),
  x('cable-lateral-raise', 'Élévation latérale poulie', 'Cable lateral raise', 'side_delt', 'iso', ['shoulders'], ['cable'], 1, [], [
    c('Poulie basse, câble devant ou derrière le corps.', 'Low pulley, cable in front of or behind you.'),
    c('Tension constante sur toute l’amplitude.', 'Constant tension through the whole range.')], { uni: true }),
  x('machine-lateral-raise', 'Élévations latérales machine', 'Machine lateral raise', 'side_delt', 'iso', ['shoulders'], ['machine'], 1, [], [
    c('Coussinets contre l’extérieur des bras.', 'Pads against the outside of the arms.'),
    c('Monte jusqu’à l’horizontale.', 'Raise to horizontal.')]),
  x('band-lateral-raise', 'Élévations latérales élastique', 'Band lateral raise', 'side_delt', 'iso', ['shoulders'], ['band'], 1, [], [
    c('Debout sur l’élastique, monte sur les côtés.', 'Stand on the band, raise to the sides.'),
    c('Contrôle la descente.', 'Control the descent.')]),
  x('reverse-pec-deck', 'Oiseau machine', 'Reverse pec deck', 'rear_delt', 'iso', ['shoulders', 'back'], ['machine'], 1, [], [
    c('Bras presque tendus, ouvre vers l’arrière.', 'Arms nearly straight, open backward.'),
    c('Cible l’arrière d’épaule, bon pour la posture.', 'Targets rear delts, good for posture.')]),
  x('rear-delt-cable-fly', 'Oiseau poulie', 'Rear delt cable fly', 'rear_delt', 'iso', ['shoulders', 'back'], ['cable'], 1, [], [
    c('Câbles croisés, ouvre les bras vers l’arrière.', 'Crossed cables, open the arms backward.'),
    c('Charge légère, sensation à l’arrière de l’épaule.', 'Light load, feel the back of the shoulder.')]),
  x('face-pull', 'Face pull', 'Face pull', 'rear_delt', 'iso', ['shoulders', 'back'], ['cable'], 1, [], [
    c('Corde à hauteur du visage, tire vers les yeux en écartant.', 'Rope at face height, pull to the eyes and spread.'),
    c('Excellent pour l’épaule et la posture.', 'Excellent for shoulder health and posture.')]),
  x('band-pull-apart', 'Écartés élastique', 'Band pull-apart', 'rear_delt', 'iso', ['shoulders', 'back'], ['band'], 1, [], [
    c('Bras tendus devant, écarte l’élastique jusqu’à la poitrine.', 'Arms straight in front, pull the band to the chest.'),
    c('Idéal entre deux séries ou au bureau.', 'Ideal between sets or at the desk.')]),
  x('prone-ytw', 'Y-T-W allongé', 'Prone Y-T-W', 'rear_delt', 'iso', ['shoulders', 'back'], ['none'], 1, [], [
    c('Sur le ventre, lève les bras en Y, puis T, puis W, pouces vers le ciel.', 'Face down, lift the arms in a Y, then T, then W, thumbs up.'),
    c('Arrière d’épaule et posture, sans matériel.', 'Rear delts and posture, no equipment.')]),
  x('db-rear-fly', 'Oiseau haltères', 'Dumbbell rear fly', 'rear_delt', 'iso', ['shoulders', 'back'], ['db'], 1, [], [
    c('Buste penché, ouvre les bras sur les côtés.', 'Torso bent over, open the arms to the sides.'),
    c('Charge légère.', 'Light load.')]),
  x('barbell-curl', 'Curl barre', 'Barbell curl', 'biceps', 'iso', ['biceps'], ['barbell'], 1, ['wrist', 'elbow'], [
    c('Coudes fixes contre le corps.', 'Elbows pinned to your sides.'),
    c('Descente en 2 à 3 s.', 'Lower over 2–3 s.')]),
  x('db-curl', 'Curl haltères', 'Dumbbell curl', 'biceps', 'iso', ['biceps'], ['db'], 1, [], [
    c('Tourne la paume vers le haut en montant.', 'Turn the palm up as you curl.'),
    c('Pas de balancier.', 'No swinging.')]),
  x('hammer-curl', 'Curl marteau', 'Hammer curl', 'biceps', 'iso', ['biceps', 'forearms'], ['db'], 1, [], [
    c('Paumes face à face.', 'Palms facing each other.'),
    c('Travaille aussi l’avant-bras.', 'Also hits the forearm.')]),
  x('bayesian-curl', 'Curl bayésien', 'Bayesian curl', 'biceps', 'iso', ['biceps'], ['cable'], 2, [], [
    c('Dos à la poulie, bras en arrière : étirement maximal.', 'Back to the pulley, arm behind: maximum stretch.'),
    c('Coude fixe.', 'Elbow fixed.')], { uni: true }),
  x('cable-curl', 'Curl barre à la poulie', 'Cable bar curl', 'biceps', 'iso', ['biceps'], ['cable'], 1, [], [
    c('Coudes fixes, tension constante.', 'Elbows fixed, constant tension.'),
    c('Contrôle la descente.', 'Control the descent.')]),
  x('preacher-curl', 'Curl pupitre', 'Preacher curl', 'biceps', 'iso', ['biceps'], ['machine'], 1, ['elbow'], [
    c('Bras collés au pupitre.', 'Arms flat on the pad.'),
    c('Ne verrouille pas brutalement en bas.', 'Don’t snap into lockout at the bottom.')]),
  x('chinup', 'Tractions supination', 'Chin-up', 'biceps', 'mod', ['biceps', 'back'], ['bar'], 2, ['elbow'], [
    c('Paumes vers toi, menton au-dessus de la barre.', 'Palms toward you, chin over the bar.'),
    c('Biceps + dos dans un seul mouvement.', 'Biceps and back in one move.')]),
  x('band-curl', 'Curl élastique', 'Band curl', 'biceps', 'iso', ['biceps'], ['band'], 1, [], [
    c('Debout sur l’élastique, coudes fixes.', 'Stand on the band, elbows fixed.'),
    c('Serre en haut.', 'Squeeze at the top.')]),
  x('rope-pushdown', 'Extension triceps corde', 'Rope pushdown', 'triceps', 'iso', ['triceps'], ['cable'], 1, [], [
    c('Coudes collés, écarte la corde en bas.', 'Elbows pinned, spread the rope at the bottom.'),
    c('Remonte jusqu’à ~90°.', 'Return to ~90°.')]),
  x('bar-pushdown', 'Extension triceps barre', 'Bar pushdown', 'triceps', 'iso', ['triceps'], ['cable'], 1, [], [
    c('Coudes fixes, poignets droits.', 'Elbows fixed, wrists straight.'),
    c('Verrouille les bras en bas.', 'Lock out at the bottom.')]),
  x('db-skullcrusher', 'Barre au front haltères', 'Dumbbell skullcrusher', 'triceps', 'iso', ['triceps'], ['db', 'bench'], 2, ['elbow'], [
    c('Coudes pointés vers le plafond, descends près des tempes.', 'Elbows point up, lower beside the temples.'),
    c('Charge modérée pour protéger les coudes.', 'Moderate load to protect the elbows.')]),
  x('overhead-triceps', 'Extension triceps au-dessus de la tête', 'Overhead triceps extension', 'triceps', 'iso', ['triceps'], ['db'], 1, ['elbow', 'shoulder'], [
    c('Haltère derrière la tête, coudes vers l’avant.', 'Dumbbell behind the head, elbows forward.'),
    c('Étirement long du triceps.', 'Long triceps stretch.')]),
  x('machine-triceps', 'Extension triceps machine', 'Machine triceps extension', 'triceps', 'iso', ['triceps'], ['machine'], 1, [], [
    c('Coudes alignés sur l’axe de la machine.', 'Elbows aligned with the machine’s pivot.'),
    c('Extension complète, retour lent.', 'Full extension, slow return.')]),
  x('bench-dips', 'Dips sur banc', 'Bench dips', 'triceps', 'iso', ['triceps'], ['box'], 1, ['shoulder'], [
    c('Mains sur un banc, descends à 90° maximum.', 'Hands on a bench, lower to 90° at most.'),
    c('Épaules basses.', 'Shoulders down.')]),
  x('band-triceps', 'Extension triceps élastique', 'Band triceps extension', 'triceps', 'iso', ['triceps'], ['band'], 1, [], [
    c('Élastique fixé en hauteur, coudes collés.', 'Band anchored high, elbows pinned.'),
    c('Extension complète.', 'Full extension.')]),

  // ——— Isolation bas du corps
  x('leg-extension', 'Leg extension', 'Leg extension', 'quad_iso', 'iso', ['quads'], ['machine'], 1, ['knee'], [
    c('Tends complètement, pause 1 s en haut.', 'Fully extend, pause 1 s at the top.'),
    c('Descente lente.', 'Slow descent.')]),
  x('wall-sit', 'Chaise au mur', 'Wall sit', 'quad_iso', 'hold', ['quads'], ['none'], 1, ['knee'], [
    c('Dos au mur, genoux à 90°.', 'Back on the wall, knees at 90°.'),
    c('Respire calmement.', 'Breathe steadily.')], { unit: 'sec' }),
  x('band-leg-curl', 'Leg curl élastique', 'Band leg curl', 'ham_iso', 'iso', ['hams'], ['band'], 1, [], [
    c('Allongé, élastique à la cheville, ramène le talon vers les fesses.', 'Lying down, band at the ankle, bring the heel to the glutes.'),
    c('Retour lent.', 'Slow return.')]),
  x('lying-leg-curl', 'Leg curl allongé', 'Lying leg curl', 'ham_iso', 'iso', ['hams'], ['machine'], 1, [], [
    c('Hanches collées au banc.', 'Hips glued to the pad.'),
    c('Descente en 3 s.', '3 s descent.')]),
  x('seated-leg-curl', 'Leg curl assis', 'Seated leg curl', 'ham_iso', 'iso', ['hams'], ['machine'], 1, [], [
    c('Cuisses bloquées, buste légèrement penché.', 'Thighs locked, torso slightly forward.'),
    c('Plus d’étirement que la version allongée.', 'More stretch than the lying version.')]),
  x('nordic-curl', 'Nordic curl', 'Nordic curl', 'ham_iso', 'iso', ['hams'], ['none'], 2, ['knee'], [
    c('Pieds bloqués, descends le plus lentement possible.', 'Feet anchored, lower as slowly as you can.'),
    c('Réduit fortement le risque de blessure aux ischios.', 'Strongly reduces hamstring injury risk.')]),
  x('slider-curl', 'Leg curl glissé', 'Slider leg curl', 'ham_iso', 'iso', ['hams', 'glutes'], ['none'], 1, [], [
    c('Pont fessier, talons sur un torchon, ramène-les.', 'Glute bridge, heels on a towel, pull them in.'),
    c('Garde les hanches hautes.', 'Keep the hips high.')]),
  x('hip-thrust', 'Hip thrust barre', 'Barbell hip thrust', 'glute', 'heavy', ['glutes', 'hams'], ['barbell', 'bench'], 1, [], [
    c('Haut du dos sur le banc, menton rentré.', 'Upper back on the bench, chin tucked.'),
    c('Serre les fessiers 1 s en haut.', 'Squeeze the glutes 1 s at the top.')]),
  x('machine-hip-thrust', 'Hip thrust machine', 'Machine hip thrust', 'glute', 'mod', ['glutes'], ['machine'], 1, [], [
    c('Bassin en rétroversion en haut.', 'Tuck the pelvis at the top.'),
    c('Pousse dans les talons.', 'Drive through the heels.')]),
  x('glute-bridge', 'Pont fessier', 'Glute bridge', 'glute', 'mod', ['glutes', 'hams'], ['none'], 1, [], [
    c('Talons près des fesses, monte en serrant.', 'Heels near the glutes, rise and squeeze.'),
    c('Version une jambe pour progresser.', 'Single-leg version to progress.')]),
  x('band-glute-bridge', 'Pont fessier élastique', 'Band glute bridge', 'glute', 'mod', ['glutes'], ['band'], 1, [], [
    c('Élastique au-dessus des genoux, garde-les écartés en montant.', 'Band above the knees, keep them apart as you rise.'),
    c('Serre 1 s en haut.', 'Squeeze 1 s at the top.')]),
  x('frog-pump', 'Frog pump', 'Frog pump', 'glute', 'iso', ['glutes'], ['none'], 1, [], [
    c('Plantes de pieds collées, genoux ouverts.', 'Soles together, knees open.'),
    c('Petites montées rapides, gros serrage.', 'Short fast reps, hard squeeze.')]),
  x('cable-kickback', 'Kickback fessier poulie', 'Cable glute kickback', 'glute', 'iso', ['glutes'], ['cable'], 1, [], [
    c('Buste penché, pousse la jambe vers l’arrière.', 'Lean forward, drive the leg back.'),
    c('Pas de cambrure.', 'Don’t arch the lower back.')], { uni: true }),
  x('glute-kickback-machine', 'Kickback fessier machine', 'Glute kickback machine', 'glute', 'iso', ['glutes'], ['machine'], 1, [], [
    c('Bassin stable, pousse avec le talon.', 'Stable hips, push with the heel.'),
    c('Contrôle le retour.', 'Control the return.')], { uni: true }),
  x('hip-abduction', 'Abduction machine', 'Hip abduction machine', 'glute', 'iso', ['glutes'], ['machine'], 1, [], [
    c('Ouvre les cuisses, pause 1 s.', 'Open the thighs, pause 1 s.'),
    c('Cible le moyen fessier.', 'Targets the glute medius.')]),
  x('band-walk', 'Marche latérale élastique', 'Lateral band walk', 'glute', 'iso', ['glutes'], ['band'], 1, [], [
    c('Élastique aux genoux, demi-squat, pas latéraux.', 'Band at the knees, half squat, side steps.'),
    c('Stabilise genoux et hanches.', 'Stabilises knees and hips.')]),
  x('calf-press', 'Mollets à la presse', 'Leg press calf raise', 'calf', 'iso', ['calves'], ['machine'], 1, [], [
    c('Avant-pied sur le bord, amplitude complète.', 'Balls of the feet on the edge, full range.'),
    c('Pause 1 s en bas, étirement.', 'Pause 1 s at the bottom stretch.')]),
  x('calf-raise', 'Mollets debout', 'Standing calf raise', 'calf', 'iso', ['calves'], ['box'], 1, [], [
    c('Sur une marche, descends le talon sous le niveau.', 'On a step, drop the heel below level.'),
    c('Une jambe à la fois pour progresser.', 'Single leg to progress.')]),
  x('machine-calf-raise', 'Mollets debout machine', 'Standing calf raise machine', 'calf', 'iso', ['calves'], ['machine'], 1, [], [
    c('Genoux presque tendus, amplitude complète.', 'Knees nearly straight, full range.'),
    c('Pause en bas en étirement.', 'Pause at the bottom stretch.')]),
  x('tibialis-raise', 'Relevés de pointes', 'Tibialis raise', 'calf', 'iso', ['calves'], ['none'], 1, [], [
    c('Dos au mur, relève les pointes de pied.', 'Back against a wall, lift your toes.'),
    c('Protège les tibias et les chevilles.', 'Protects shins and ankles.')]),

  // ——— Gainage
  x('plank', 'Planche sur les coudes', 'Forearm plank', 'core', 'hold', ['core'], ['none'], 1, [], [
    c('Corps aligné, serre fessiers et abdos.', 'Body aligned, squeeze glutes and abs.'),
    c('Arrête dès que le bas du dos se creuse.', 'Stop as soon as the lower back sags.')], { unit: 'sec' }),
  x('high-plank', 'Planche bras tendus', 'High plank', 'core', 'hold', ['core', 'shoulders'], ['none'], 1, ['wrist'], [
    c('Mains sous les épaules, pousse le sol.', 'Hands under shoulders, push the floor away.'),
    c('Prépare aussi les poignets.', 'Also conditions the wrists.')], { unit: 'sec' }),
  x('side-plank', 'Planche latérale', 'Side plank', 'core', 'hold', ['core'], ['none'], 1, [], [
    c('Coude sous l’épaule, bassin haut.', 'Elbow under shoulder, hips high.'),
    c('Protège le bas du dos.', 'Protects the lower back.')], { unit: 'sec', uni: true }),
  x('dead-bug', 'Dead bug', 'Dead bug', 'core', 'iso', ['core'], ['none'], 1, [], [
    c('Bas du dos plaqué au sol en permanence.', 'Lower back pressed down at all times.'),
    c('Bras et jambe opposés s’allongent lentement.', 'Opposite arm and leg extend slowly.')]),
  x('bird-dog', 'Bird dog', 'Bird dog', 'core', 'iso', ['core', 'back'], ['none'], 1, [], [
    c('À quatre pattes, allonge bras et jambe opposés sans bouger le bassin.', 'On all fours, extend opposite arm and leg without moving the hips.'),
    c('Excellent pour un dos sensible.', 'Excellent for a sensitive back.')], { uni: true }),
  x('hollow-hold', 'Hollow hold', 'Hollow hold', 'core', 'hold', ['core'], ['none'], 2, [], [
    c('Bas du dos au sol, bras et jambes tendus au ras du sol.', 'Lower back down, arms and legs long, just off the floor.'),
    c('Base du gainage de gymnaste.', 'The gymnast’s core foundation.')], { unit: 'sec' }),
  x('hanging-leg-raise', 'Relevés de jambes suspendu', 'Hanging leg raise', 'core', 'iso', ['core', 'forearms'], ['bar'], 2, [], [
    c('Suspendu, monte les genoux puis les jambes tendues.', 'Hanging, raise knees then straight legs.'),
    c('Enroule le bassin, pas de balancier.', 'Curl the pelvis, no swinging.')]),
  x('russian-twist', 'Russian twist', 'Russian twist', 'core', 'iso', ['core'], ['none'], 1, ['back'], [
    c('Buste incliné, tourne depuis les côtes.', 'Lean back, rotate from the ribcage.'),
    c('Dos long, pas arrondi.', 'Long spine, not rounded.')]),
  x('pallof-press', 'Pallof press', 'Pallof press', 'core', 'iso', ['core'], ['band'], 1, [], [
    c('Élastique sur le côté, pousse devant sans tourner.', 'Band to your side, press out without rotating.'),
    c('Anti-rotation : top pour le dos.', 'Anti-rotation: great for the back.')]),

  // ——— Puissance, sauts, sprint
  x('jump-squat', 'Squat sauté', 'Jump squat', 'power', 'power', ['quads', 'glutes', 'calves'], ['none'], 1, ['knee', 'ankle'], [
    c('Saute au maximum, réception silencieuse.', 'Jump max height, land quietly.'),
    c('Repos complet entre les séries.', 'Full rest between sets.')]),
  x('broad-jump', 'Saut en longueur sans élan', 'Broad jump', 'power', 'power', ['quads', 'glutes', 'hams'], ['none'], 1, ['knee', 'ankle'], [
    c('Bras en balancier, saute loin, réception stable 2 s.', 'Swing the arms, jump far, stick the landing 2 s.'),
    c('Note ta distance : c’est ton test de référence.', 'Log your distance: it’s your benchmark.')]),
  x('box-jump', 'Saut sur boîte', 'Box jump', 'power', 'power', ['quads', 'glutes', 'calves'], ['box'], 1, ['knee', 'ankle'], [
    c('Monte en sautant, redescends en marchant.', 'Jump up, step down.'),
    c('Hauteur où tu atterris en squat, pas genoux à la poitrine.', 'A height you land in a squat, not knees to chest.')]),
  x('pogo-hops', 'Pogo hops', 'Pogo hops', 'power', 'power', ['calves'], ['none'], 1, ['ankle'], [
    c('Petits rebonds rapides sur l’avant-pied, genoux presque tendus.', 'Small quick bounces on the balls of the feet, knees nearly straight.'),
    c('Rend les tendons d’Achille réactifs.', 'Makes the Achilles springy.')]),
  x('tuck-jump', 'Tuck jumps', 'Tuck jumps', 'power', 'power', ['quads', 'core'], ['none'], 2, ['knee', 'ankle'], [
    c('Genoux à la poitrine en l’air, réception souple.', 'Knees to chest in the air, soft landing.'),
    c('Prépare aux rotations.', 'Prepares for rotations.')]),
  x('bounds', 'Bondissements', 'Bounds', 'power', 'power', ['glutes', 'quads', 'calves'], ['outdoor'], 2, ['knee', 'ankle'], [
    c('Foulées bondissantes longues, bras actifs.', 'Long springing strides, active arms.'),
    c('Sur surface souple (herbe, piste).', 'On a soft surface (grass, track).')]),
  x('jump-rope', 'Corde à sauter', 'Jump rope', 'power', 'cardio', ['calves', 'full'], ['none'], 1, ['ankle'], [
    c('Sauts bas sur l’avant-pied, poignets qui tournent.', 'Low hops on the balls of the feet, wrists turn the rope.'),
    c('Chevilles, tendons et cardio en un.', 'Ankles, tendons and cardio in one.')], { unit: 'sec' }),
  x('sprint', 'Sprints courts', 'Short sprints', 'sprint', 'power', ['hams', 'glutes', 'calves'], ['outdoor'], 1, ['knee', 'ankle'], [
    c('10 à 40 m à vitesse maximale, repos 2 à 3 min.', '10–40 m at top speed, 2–3 min rest.'),
    c('Échauffement complet avant.', 'Full warm-up first.')], { unit: 'm' }),
  x('a-skips', 'Montées de genoux (A-skips)', 'A-skips', 'sprint', 'skill', ['hams', 'calves'], ['none'], 1, [], [
    c('Genou haut, pied qui griffe le sol sous la hanche.', 'High knee, foot claws down under the hip.'),
    c('Rythme et posture de course.', 'Running rhythm and posture.')], { unit: 'm' }),
  x('sled-push', 'Poussée de traîneau', 'Sled push', 'conditioning', 'power', ['quads', 'glutes', 'full'], ['machine'], 1, [], [
    c('Corps penché à 45°, petits pas puissants.', 'Body at 45°, short powerful steps.'),
    c('Accélération sans impact.', 'Acceleration without impact.')], { unit: 'm' }),
  x('burpee', 'Burpee', 'Burpee', 'conditioning', 'cardio', ['full'], ['none'], 1, ['wrist', 'knee'], [
    c('Mains au sol, pieds en arrière, pompe facultative, saut.', 'Hands down, feet back, optional push-up, jump.'),
    c('Rythme régulier plutôt que précipité.', 'Steady rhythm rather than rushed.')]),
  x('mountain-climber', 'Mountain climber', 'Mountain climber', 'conditioning', 'cardio', ['core', 'full'], ['none'], 1, ['wrist'], [
    c('Position de pompe, ramène les genoux vers la poitrine en alternant.', 'Push-up position, drive knees to chest alternately.'),
    c('Hanches basses, épaules au-dessus des mains.', 'Hips low, shoulders over hands.')], { unit: 'sec' }),
  x('shadow-boxing', 'Shadow boxing', 'Shadow boxing', 'conditioning', 'cardio', ['shoulders', 'core', 'full'], ['none'], 1, [], [
    c('Garde haute, enchaîne directs et crochets en restant mobile.', 'Hands up, chain jabs and hooks while moving.'),
    c('Rounds de 2 à 3 min.', '2–3 min rounds.')], { unit: 'min' }),
  x('battle-rope', 'Cordes ondulatoires', 'Battle ropes', 'conditioning', 'cardio', ['shoulders', 'core', 'full'], ['machine'], 1, [], [
    c('Demi-squat, vagues rapides avec les bras.', 'Half squat, fast waves with the arms.'),
    c('Intervalles 20 à 30 s.', '20–30 s intervals.')], { unit: 'sec' }),

  // ——— Parkour : réceptions, chevilles, poignets, grip
  x('drop-landing', 'Réceptions de drop', 'Drop landings', 'landing', 'skill', ['quads', 'glutes', 'calves'], ['box'], 1, ['knee', 'ankle'], [
    c('Descends d’une boîte, réception avant-pied puis talons, silencieuse.', 'Step off a box, land balls of feet then heels, silently.'),
    c('Monte de 20 à 30 cm par bloc seulement si c’est propre et sans douleur.', 'Add 20–30 cm per block only if clean and pain-free.')]),
  x('precision-jump', 'Sauts de précision', 'Precision jumps', 'landing', 'skill', ['quads', 'calves'], ['outdoor'], 2, ['knee', 'ankle'], [
    c('Vise une ligne ou un rail, réception sur l’avant-pied, tiens 2 s.', 'Aim for a line or rail, land on the balls of the feet, hold 2 s.'),
    c('Distance progressive, jamais au-delà de ce que tu tiens.', 'Progress distance, never beyond what you can stick.')]),
  x('roll', 'Roulade de parkour', 'Parkour roll', 'landing', 'skill', ['full'], ['none'], 1, ['shoulder', 'neck'], [
    c('Épaule vers hanche opposée, en diagonale, jamais sur la nuque.', 'Shoulder to opposite hip, diagonal, never over the neck.'),
    c('Sur herbe ou tapis d’abord.', 'On grass or a mat first.')]),
  x('slow-calf-raise', 'Mollets lourds lents', 'Slow heavy calf raise', 'ankle', 'iso', ['calves'], ['box'], 1, [], [
    c('3 s montée, 3 s descente, une jambe si possible.', '3 s up, 3 s down, single leg if possible.'),
    c('Renforce le tendon d’Achille.', 'Strengthens the Achilles tendon.')], { uni: true }),
  x('tiptoe-hold', 'Isométrie sur pointe', 'Tiptoe isometric hold', 'ankle', 'hold', ['calves'], ['none'], 1, [], [
    c('Monte sur la pointe et tiens, genou légèrement fléchi.', 'Rise onto your toes and hold, knee slightly bent.'),
    c('30 à 45 s par jambe.', '30–45 s per leg.')], { unit: 'sec', uni: true }),
  x('single-leg-balance', 'Équilibre sur une jambe', 'Single-leg balance', 'ankle', 'skill', ['calves', 'core'], ['none'], 1, [], [
    c('Yeux ouverts, puis fermés, puis sur coussin.', 'Eyes open, then closed, then on a cushion.'),
    c('Réduit le risque d’entorse.', 'Reduces sprain risk.')], { unit: 'sec', uni: true }),
  x('wrist-pushup', 'Pompes poignets', 'Wrist push-ups', 'wrist', 'iso', ['forearms'], ['none'], 1, ['wrist'], [
    c('À genoux, paumes puis dos des mains au sol, bascule doucement.', 'On your knees, palms then backs of hands down, rock gently.'),
    c('Prépare les appuis des passements.', 'Prepares the wrists for vaults.')]),
  x('wrist-curls', 'Flexions/extensions de poignet', 'Wrist curls and extensions', 'wrist', 'iso', ['forearms'], ['db'], 1, [], [
    c('Avant-bras posé, poignet seul qui bouge.', 'Forearm supported, only the wrist moves.'),
    c('Les deux sens : paumes vers le haut puis vers le bas.', 'Both ways: palms up, then palms down.')]),
  x('quadrupedal', 'Quadrupédie', 'Quadrupedal movement', 'wrist', 'skill', ['shoulders', 'core', 'full'], ['none'], 1, ['wrist'], [
    c('Marche en appui mains-pieds, genoux bas, dos plat.', 'Move on hands and feet, knees low, back flat.'),
    c('Avant, arrière, latéral.', 'Forward, backward, sideways.')], { unit: 'm' }),
  x('dead-hang', 'Suspension', 'Dead hang', 'grip', 'hold', ['forearms', 'back'], ['bar'], 1, [], [
    c('Bras tendus, épaules légèrement engagées.', 'Arms straight, shoulders slightly engaged.'),
    c('Base du grip et de la santé d’épaule.', 'Foundation for grip and shoulder health.')], { unit: 'sec' }),
  x('cat-hang', 'Cat hang', 'Cat hang', 'grip', 'hold', ['forearms', 'back', 'core'], ['outdoor'], 2, ['shoulder'], [
    c('Suspendu à un mur, pieds contre le mur.', 'Hanging from a wall top, feet on the wall.'),
    c('Position clé des montées de mur.', 'Key position for climb-ups.')], { unit: 'sec' }),
  x('farmer-walk', 'Marche du fermier', 'Farmer’s walk', 'grip', 'hold', ['forearms', 'core', 'full'], ['db'], 1, [], [
    c('Haltères lourds, marche droite et lente.', 'Heavy dumbbells, walk tall and slow.'),
    c('Grip, épaules et gainage.', 'Grip, shoulders and core.')], { unit: 'm' }),
  x('scap-pulls', 'Tirages d’omoplates', 'Scapular pulls', 'grip', 'iso', ['back'], ['bar'], 1, [], [
    c('Suspendu, abaisse les épaules sans plier les bras.', 'Hanging, pull the shoulders down without bending the arms.'),
    c('Prépare les tractions et les muscle-ups.', 'Prepares pull-ups and muscle-ups.')]),
  x('muscle-up-prog', 'Muscle-up (progression)', 'Muscle-up (progression)', 'vpull', 'skill', ['back', 'chest', 'triceps'], ['bar'], 3, ['shoulder', 'elbow', 'wrist'], [
    c('Tractions explosives à la poitrine puis transition basse.', 'Explosive chest-to-bar pulls, then low transition.'),
    c('Uniquement avec 10 tractions et 15 dips propres.', 'Only with 10 clean pull-ups and 15 dips.')]),

  // ——— Tendons et isométries
  x('spanish-squat', 'Spanish squat (isométrie)', 'Spanish squat (isometric)', 'tendon', 'hold', ['quads'], ['band'], 1, [], [
    c('Élastique derrière les genoux, assis en arrière, tibias verticaux.', 'Band behind the knees, sit back, vertical shins.'),
    c('45 s : soulage et renforce le tendon rotulien.', '45 s: relieves and strengthens the patellar tendon.')], { unit: 'sec' }),
  x('split-squat-iso', 'Fente isométrique', 'Split squat isometric', 'tendon', 'hold', ['quads', 'glutes'], ['none'], 1, [], [
    c('Position basse de fente, tiens 30 à 45 s.', 'Hold the bottom of a split squat 30–45 s.'),
    c('Tendons solides sans impact.', 'Strong tendons without impact.')], { unit: 'sec', uni: true }),

  // ——— Mobilité et souplesse
  x('worlds-greatest', 'Le meilleur étirement du monde', 'World’s greatest stretch', 'mob', 'mob', ['full'], ['none'], 1, [], [
    c('Fente basse, coude vers le sol, puis rotation bras vers le ciel.', 'Deep lunge, elbow to the floor, then rotate arm to the sky.'),
    c('Hanches, thorax et ischios en un.', 'Hips, thoracic spine and hamstrings in one.')], { uni: true }),
  x('couch-stretch', 'Étirement du canapé', 'Couch stretch', 'mob', 'mob', ['quads'], ['box'], 1, [], [
    c('Genou contre un mur ou un canapé, pied relevé derrière.', 'Knee against a wall or couch, foot up behind.'),
    c('Fléchisseurs de hanche raides à cause de la position assise.', 'For hip flexors tight from sitting.')], { unit: 'sec', uni: true }),
  x('hip-90-90', 'Mobilité 90/90', '90/90 hip switch', 'mob', 'mob', ['glutes'], ['none'], 1, [], [
    c('Assis, deux jambes à 90°, bascule d’un côté à l’autre.', 'Seated, both legs at 90°, switch side to side.'),
    c('Rotation interne et externe des hanches.', 'Hip internal and external rotation.')]),
  x('pike-stretch', 'Étirement pike / pancake', 'Pike and pancake stretch', 'mob', 'mob', ['hams'], ['none'], 1, [], [
    c('Jambes tendues, plie depuis les hanches, dos long.', 'Legs straight, fold from the hips, long back.'),
    c('Clé pour les flips et les kicks.', 'Key for flips and kicks.')], { unit: 'sec' }),
  x('split-stretch', 'Grand écart (progression)', 'Split stretch (progression)', 'mob', 'mob', ['hams', 'quads'], ['none'], 2, [], [
    c('Avec appuis sous les mains, descends sans forcer.', 'With hand supports, lower without forcing.'),
    c('Respire, 30 à 60 s.', 'Breathe, 30–60 s.')], { unit: 'sec', uni: true }),
  x('bridge', 'Pont (backbend)', 'Bridge (backbend)', 'mob', 'mob', ['back', 'shoulders'], ['none'], 2, ['back', 'wrist'], [
    c('Mains et pieds au sol, pousse les hanches et la poitrine.', 'Hands and feet down, push hips and chest up.'),
    c('Prépare les rotations arrière.', 'Prepares backward rotations.')], { unit: 'sec' }),
  x('thoracic-opener', 'Ouverture thoracique', 'Thoracic opener', 'mob', 'mob', ['back'], ['none'], 1, [], [
    c('Sur le côté, genoux pliés, ouvre le bras du dessus.', 'Side-lying, knees bent, open the top arm.'),
    c('Suis ta main du regard.', 'Follow your hand with your eyes.')], { uni: true }),
  x('cat-cow', 'Chat-vache', 'Cat-cow', 'mob', 'mob', ['back'], ['none'], 1, [], [
    c('À quatre pattes, arrondis puis creuse le dos lentement.', 'On all fours, round then arch slowly.'),
    c('Synchronise avec la respiration.', 'Sync with your breath.')]),
  x('cobra', 'Cobra', 'Cobra stretch', 'mob', 'mob', ['core', 'back'], ['none'], 1, [], [
    c('Allongé sur le ventre, pousse sur les mains, bassin au sol.', 'Lying face down, push up on the hands, hips down.'),
    c('Contre la posture assise.', 'Counters the sitting posture.')], { unit: 'sec' }),
  x('wall-slides', 'Glissés au mur', 'Wall slides', 'mob', 'mob', ['shoulders', 'back'], ['none'], 1, [], [
    c('Dos et bras contre le mur, glisse les bras vers le haut.', 'Back and arms on the wall, slide the arms up.'),
    c('Épaules basses, côtes rentrées.', 'Shoulders down, ribs in.')]),
  x('chin-tuck', 'Rentrés de menton', 'Chin tucks', 'mob', 'mob', ['back'], ['none'], 1, [], [
    c('Recule la tête comme pour faire un double menton.', 'Draw the head back, like making a double chin.'),
    c('Contre la tête projetée devant l’écran.', 'Counters forward head posture at the screen.')]),
  x('ankle-mob', 'Mobilité cheville genou au mur', 'Knee-to-wall ankle mobility', 'mob', 'mob', ['calves'], ['none'], 1, [], [
    c('Pied face au mur, avance le genou sans décoller le talon.', 'Foot facing the wall, drive the knee forward, heel down.'),
    c('Améliore squat et réceptions.', 'Improves squats and landings.')], { uni: true }),

  // ——— Cardio
  x('walk', 'Marche active', 'Brisk walk', 'cardio', 'cardio', ['full'], ['none'], 1, [], [
    c('Rythme où tu peux parler mais pas chanter.', 'A pace where you can talk but not sing.'),
    c('La base de la santé et de la dépense.', 'The base of health and energy expenditure.')], { unit: 'min' }),
  x('easy-run', 'Footing facile', 'Easy run', 'cardio', 'cardio', ['full'], ['none'], 1, ['knee', 'ankle'], [
    c('Allure conversationnelle (zone 2).', 'Conversational pace (zone 2).'),
    c('80 % de ton cardio devrait être facile.', '80% of your cardio should be easy.')], { unit: 'min' }),
  x('intervals', 'Fractionné', 'Intervals', 'cardio', 'cardio', ['full'], ['none'], 2, ['knee', 'ankle'], [
    c('Ex. 6 × 1 min vite / 1 min 30 lent.', 'E.g. 6 × 1 min hard / 1 min 30 easy.'),
    c('Une seule séance intense par semaine.', 'Only one hard session per week.')], { unit: 'min' }),
  x('treadmill-run', 'Course sur tapis', 'Treadmill run', 'cardio', 'cardio', ['full'], ['cardio'], 1, ['knee', 'ankle'], [
    c('Inclinaison 1 % pour imiter l’extérieur.', '1% incline to mimic outdoors.'),
    c('Foulée courte et légère.', 'Short, light stride.')], { unit: 'min' }),
  x('incline-walk', 'Marche inclinée', 'Incline walk', 'cardio', 'cardio', ['full', 'glutes'], ['cardio'], 1, [], [
    c('Pente 8 à 12 %, sans te tenir aux barres.', '8–12% incline, without holding the rails.'),
    c('Cardio doux pour les articulations.', 'Joint-friendly cardio.')], { unit: 'min' }),
  x('rower', 'Rameur', 'Rowing machine', 'cardio', 'cardio', ['full', 'back'], ['cardio'], 1, ['back'], [
    c('Jambes, puis buste, puis bras ; retour dans l’ordre inverse.', 'Legs, then torso, then arms; reverse on the way back.'),
    c('Dos droit.', 'Straight back.')], { unit: 'min' }),
  x('bike', 'Vélo', 'Cycling', 'cardio', 'cardio', ['quads', 'full'], ['cardio'], 1, [], [
    c('Selle à hauteur de hanche.', 'Saddle at hip height.'),
    c('Sans impact pour les genoux.', 'No impact on the knees.')], { unit: 'min' }),
  x('assault-bike', 'Air bike', 'Air bike', 'cardio', 'cardio', ['full'], ['cardio'], 1, [], [
    c('Bras et jambes ensemble.', 'Arms and legs together.'),
    c('Parfait pour les intervalles courts.', 'Perfect for short intervals.')], { unit: 'min' }),
  x('elliptical', 'Elliptique', 'Elliptical', 'cardio', 'cardio', ['full'], ['cardio'], 1, [], [
    c('Posture droite, pousse avec les talons.', 'Stand tall, push through the heels.'),
    c('Aucun impact.', 'Zero impact.')], { unit: 'min' }),
  x('arc-trainer', 'Arc trainer', 'Arc trainer', 'cardio', 'cardio', ['full', 'glutes'], ['cardio'], 1, [], [
    c('Mouvement en arc, doux pour les genoux.', 'Arc motion, easy on the knees.'),
    c('Augmente la résistance plutôt que la vitesse.', 'Raise resistance rather than speed.')], { unit: 'min' }),
  x('stepmill', 'Escalier mécanique', 'Stair climber', 'cardio', 'cardio', ['glutes', 'quads', 'full'], ['cardio'], 1, [], [
    c('Pied entier sur la marche, ne t’appuie pas sur les bras.', 'Whole foot on the step, don’t lean on the rails.'),
    c('Brûle beaucoup, renforce les fessiers.', 'High burn, strong glutes.')], { unit: 'min' }),
  x('swim', 'Natation', 'Swimming', 'cardio', 'cardio', ['full', 'back'], ['pool'], 1, [], [
    c('Allure régulière, expire dans l’eau.', 'Steady pace, breathe out underwater.'),
    c('Cardio sans impact, idéal en récupération.', 'Zero-impact cardio, ideal for recovery.')], { unit: 'min' }),
  x('obstacle-circuit', 'Circuit d’obstacles', 'Obstacle circuit', 'conditioning', 'skill', ['full'], ['outdoor'], 2, ['ankle', 'knee', 'wrist'], [
    c('Enchaîne passements, sauts et quadrupédie 30 à 60 s.', 'Chain vaults, jumps and quadrupedal moves for 30–60 s.'),
    c('Qualité d’abord : arrête quand la technique se dégrade.', 'Quality first: stop when technique fades.')], { unit: 'sec' }),

  // ——— Routines du quotidien
  x('active-break', 'Pause active', 'Active break', 'routine', 'cardio', ['full'], ['none'], 1, [], [
    c('Toutes les 30 min : lève-toi et marche 2 min.', 'Every 30 min: stand up and walk 2 min.'),
    c('Baisse la glycémie après les repas.', 'Lowers post-meal blood sugar.')], { unit: 'min' }),
  x('high-knees', 'Montées de genoux sur place', 'High knees in place', 'routine', 'cardio', ['full'], ['none'], 1, [], [
    c('30 s, rythme modéré.', '30 s, moderate pace.'),
    c('Alternative à la marche au bureau.', 'Desk alternative to walking.')], { unit: 'sec' }),
  x('jumping-jack', 'Jumping jacks', 'Jumping jacks', 'routine', 'cardio', ['full'], ['none'], 1, ['ankle'], [
    c('Saute en écartant bras et jambes, rythme léger.', 'Jump spreading arms and legs, light rhythm.'),
    c('Réveille le corps en 30 s.', 'Wakes the body up in 30 s.')], { unit: 'sec' }),
  x('calf-pump', 'Pompe des mollets', 'Calf pump', 'routine', 'mob', ['calves'], ['none'], 1, [], [
    c('Assis ou debout, monte et descends sur les pointes.', 'Seated or standing, rise and lower on the toes.'),
    c('Fait remonter le sang des jambes.', 'Helps blood return from the legs.')]),
  x('legs-up', 'Jambes surélevées', 'Legs up the wall', 'routine', 'mob', ['full'], ['none'], 1, [], [
    c('Allongé, jambes contre le mur, 3 à 5 min.', 'Lying down, legs up the wall, 3–5 min.'),
    c('Jambes lourdes et récupération.', 'Heavy legs and recovery.')], { unit: 'min' }),
  x('diaphragm-breath', 'Respiration diaphragmatique', 'Diaphragmatic breathing', 'routine', 'mob', ['core'], ['none'], 1, [], [
    c('Inspire 4 s par le ventre, expire 6 s.', 'Breathe in 4 s into the belly, out 6 s.'),
    c('Calme le système nerveux.', 'Calms the nervous system.')], { unit: 'min' }),
]

export const EX_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]))

<!-- Copie du document de conception (Claude Docs) : https://claude.ai/artifact/GzCM3KSipEDCL9iXzAP8oc -->

# Aureus Health — Moteur de profilage et de programmes

 · 

## Avertissement (affiché dans l'app)

Texte affiché au début du questionnaire, sur l'écran de résultat et dans le profil :

Aureus Health est un outil de coaching sportif et nutritionnel, pas un avis médical. Les profils, estimations (taux de gras, besoins caloriques, type de fibres) et programmes sont indicatifs. Ils ne remplacent ni un médecin, ni un diététicien, ni un kiné. En cas de douleur, de maladie, de grossesse, de traitement ou de doute, consulte un professionnel de santé avant de commencer.

Règles qui en découlent dans le moteur :
- 
- 

Toute réponse « oui » au bloc santé (douleur thoracique à l'effort, malaise, problème cardiaque connu, grossesse, chirurgie récente) affiche un message « Demande l'accord de ton médecin avant de commencer » et bascule sur un programme doux.
- 

Les indicateurs de santé (graisse viscérale, rétention d'eau, stress) sont présentés comme des signaux et des conseils de mode de vie, jamais comme un diagnostic.
- 

Les données médicales (prise de sang, tension) sont toutes facultatives, avec un bouton « Je ne sais pas / passer ».

## Principe : un entonnoir déterministe, sans IA

Chaque réponse fixe une variable du profil ; la combinaison des variables donne un profil unique et son programme, calculés par des règles écrites à l'avance. Pas d'IA au moment de l'usage : deux personnes avec les mêmes réponses obtiennent exactement le même résultat, hors ligne.

L'entonnoir se resserre en 4 étages :
- 
- 

Qui tu es : âge, sexe, taille, poids, mensurations. Fixe le métabolisme de base, le taux de gras estimé et la silhouette.
- 

D'où tu pars : historique d'entraînement, sports, blessures, tests physiques. Fixe le niveau, les limitations et la tendance de fibres.
- 

Comment tu vis : sommeil, stress, temps assis, activité quotidienne, alimentation. Fixe la capacité de récupération et les routines du quotidien.
- 

Où tu vas : corps visé, compétences, lieu (maison ou salle), matériel, temps disponible. Fixe l'objectif, puis l'app propose des options chiffrées (minimum / moyen / maximum) pour le délai et le rythme. L'utilisateur choisit ; rien n'est inventé.

À la fin : écran de résultat (profil, archétype, personnage, explications), puis programme. Une fois l'objectif atteint : choix entre entretien et nouvel objectif.

Pourquoi des dimensions plutôt qu'une liste de profils écrits à la main. Avec une dizaine de variables à 3 ou 4 niveaux, on dépasse des centaines de milliers de combinaisons. On ne peut pas rédiger chacune à la main, mais on peut toutes les calculer : chaque dimension apporte ses propres règles et son propre paragraphe d'explication, et le moteur les assemble. Le nombre de profils est donc illimité en pratique, et chacun reçoit une explication sur mesure.

## Ce qu'on peut vraiment mesurer (et comment l'app l'utilise)

Les étiquettes que tu veux (endo/ecto/méso, fibres rapides ou lentes, fast ou slow burner) restent dans l'app, mais chacune est calculée depuis des mesures réelles et ne décide pas seule du programme. Raison : leur pouvoir de prédiction est faible, et un profil honnête est plus crédible qu'un horoscope. | Étiquette | Ce que dit la recherche | Comment l'app la calcule | Ce qu'elle change |  | Somatotype (endo / méso / ecto) | Décrit bien la silhouette. Une étude 2026 (Parnell et al., préprint, labo de Schoenfeld) le juge « faible prédicteur » de la prise de muscle et de force ( - Biolayne). | Depuis le taux de gras estimé, le rapport poids/taille et les tours de poignet et de bras. Résultat en 3 notes, ex. « méso-endo ». | La présentation et la nutrition de départ, pas le volume d'entraînement. |  | Fibres rapides / lentes | Le nombre de reps à 80 % du max est modérément corrélé au % de fibres rapides (r = −0,38) ( - Hall et al. 2021). Moins de 7 reps : plutôt rapides ; plus de 12 : plutôt lentes ( - Topend Sports). | Test facultatif, réservé aux personnes déjà entraînées. Sinon : déduit des sports pratiqués (sprint, saut vs endurance) et d'un test de sauts. | Une tendance : la part de séries lourdes (4–6 reps) vs longues (12–20) dans le programme, à ±20 %. |  | Fast / slow burner (métabolisme) | La dépense de base dépend surtout de la masse maigre ; les écarts individuels réels sont modestes, et le corps s'adapte au régime ( - Trexler et al. 2014). | Formule de départ, puis recalibrage après 2–3 semaines avec l'évolution réelle du poids et des calories saisies. | Les calories. L'étiquette affichée vient du recalibrage, pas d'une impression. |  | Graisse viscérale | Le tour de taille est l'indicateur pratique le plus simple. | Rapport tour de taille / taille. | Priorité au cardio, au sommeil et à la gestion du stress. |  | Stress, cortisol, rétention d'eau | Non mesurables par questions. | Signaux déclarés : sommeil, stress perçu, sel, eau, gonflements. | Routines du quotidien et conseils de mode de vie, sans diagnostic. | Le test de force maximale comporte un risque pour un débutant : l'app le propose seulement si l'historique indique plus de 6 mois d'entraînement, avec un partenaire.
## Les dimensions du profil

Le profil = 13 dimensions, chacune avec quelques niveaux. Leur combinaison donne plus de 10 millions de profils possibles, chacun avec son code unique, par exemple H·30·G3·MEN·INT·RAP·R2·SED·DOS·RECOMP·PK+END·SALLE·4J60. | # | Dimension | Niveaux | Calculée à partir de | Pilote surtout |  | 1 | Sexe | H, F | Déclaration | Seuils de taux de gras, calories, besoins en fer et calcium |  | 2 | Âge | 18–29, 30–44, 45–59, 60+ | Date de naissance | Récupération, volume d'entretien, travail osseux et équilibre |  | 3 | Composition | G1 très sec → G5 surpoids marqué | Taux de gras estimé (formule US Navy) + tour de taille | Phase de départ (sèche, recompo ou prise), déficit permis |  | 4 | Silhouette | ENDO, MÉSO, ECTO et mixtes (MEN, MEC…) | Composition + ossature (poignet) + muscularité perçue | Présentation, répartition des macros |  | 5 | Niveau | DÉB (< 6 mois), INT (6 mois–3 ans), AVA (> 3 ans) | Historique + tests | Volume de départ, complexité des exercices, vitesse de progression |  | 6 | Fibres | RAP, MIX, LENT | Test reps ou sports passés + test de sauts | Part de séries lourdes vs longues |  | 7 | Récupération | R1 bonne, R2 moyenne, R3 faible | Sommeil, stress, âge, travail physique | Volume max, nombre de jours, deload plus fréquent |  | 8 | Quotidien | SED (assis > 8 h), MIX, ACT | Heures assis, pas, métier | Routines posture et lymphe, dépense quotidienne |  | 9 | Limitations | aucune, DOS, ÉPAULE, GENOU, HANCHE, plusieurs | Blessures et douleurs déclarées | Exercices exclus ou remplacés |  | 10 | Objectif physique | SEC, RECOMP, MASSE, ATHL, ESTH, SANTÉ | Choix + cohérence avec la composition | Calories, volume, cardio |  | 11 | Compétences | 0 à 3 parmi : vitesse, endurance, détente, parkour, os, mobilité, grip | Choix | Blocs d'exercices ajoutés |  | 12 | Lieu et matériel | MAISON-0, MAISON-HALTÈRES, SALLE | Choix | Bibliothèque d'exercices utilisable |  | 13 | Disponibilité | 2 à 6 jours, 30 à 90 min | Choix parmi les options min / moyen / max | Split et nombre d'exercices par séance | Cohérence automatique. Si l'objectif contredit la composition (ex. MASSE avec G5), l'app propose d'abord une phase de recompo et explique pourquoi, mais l'utilisateur garde le dernier mot.
## Le questionnaire

9 blocs, environ 45 questions, 8 à 12 minutes. Chaque question a une raison d'être : si sa réponse ne change rien au programme, elle n'est pas posée. Les questions marquées « passable » ont un bouton « Je ne sais pas / passer » ; le moteur prend alors une valeur par défaut prudente.

Bloc 0 — Sécurité (obligatoire, 6 questions oui/non). Inspiré des questionnaires de pré-activité reconnus (type PAR-Q+, reformulé, pas recopié) : problème cardiaque ou tension connue, douleur thoracique, malaise ou perte de connaissance récente, maladie chronique suivie, grossesse ou post-partum < 6 mois, chirurgie ou blessure récente. Un seul « oui » → message « demande l'accord de ton médecin » + programme doux, que l'utilisateur peut lever lui-même après accord. | Bloc | Question | Réponses | Passable | Ce que ça change |  | 1 Profil | Sexe, date de naissance, taille, poids | Valeurs | Non | Dimensions 1, 2, base des calculs |  | 1 Profil | Tour de taille (nombril), de cou, de hanches (F) | cm, avec schéma de mesure | Oui | Taux de gras (US Navy), rapport taille / hauteur |  | 1 Profil | Tour de poignet, de bras contracté | cm | Oui | Ossature et muscularité → silhouette |  | 1 Profil | Photo de silhouette la plus proche | 6 silhouettes par sexe | Oui | Taux de gras de secours si pas de mesures |  | 2 Historique | Depuis combien de temps tu t'entraînes régulièrement ? | Jamais, < 6 mois, 6 mois–3 ans, > 3 ans, arrêté depuis… | Non | Niveau (dim. 5) |  | 2 Historique | Quel type d'entraînement ? | Muscu, poids du corps, cardio, sport collectif… (multi) | Non | Exercices déjà maîtrisés |  | 2 Historique | Sports pratiqués avant ou maintenant | Liste + intensité (loisir, compétition) | Oui | Tendance fibres, compétences déjà acquises |  | 2 Historique | Charges actuelles sur 3 mouvements (si salle) | kg × reps | Oui | Charges de départ |  | 3 Corps | Blessures ou douleurs actuelles / passées | Carte du corps cliquable + intensité 0–10 | Non | Limitations (dim. 9) |  | 3 Corps | Douleur qui augmente à l'effort ? | Oui / non par zone | Non | Exclut l'exercice, conseille un kiné |  | 3 Corps | Mobilité : 4 auto-tests guidés (toucher les orteils, squat profond, bras au-dessus de la tête, rotation) | Réussi / partiel / non | Oui | Bloc mobilité ajouté, exercices adaptés |  | 4 Tests | Pompes max (genoux si besoin) | Nombre | Oui | Niveau haut du corps |  | 4 Tests | Squat poids du corps en 60 s | Nombre | Oui | Niveau bas du corps |  | 4 Tests | Gainage planche | Secondes | Oui | Niveau gainage |  | 4 Tests | Saut en longueur sans élan | cm | Oui | Puissance → tendance fibres |  | 4 Tests | Test de reps à 80 % du max (entraînés > 6 mois) | Reps | Oui | Tendance fibres (dim. 6) |  | 5 Quotidien | Heures assis par jour | < 4, 4–8, 8–12, > 12 | Non | Dimension 8, routines posture |  | 5 Quotidien | Pas par jour ou métier physique | Estimation | Oui | Dépense quotidienne |  | 5 Quotidien | Sommeil moyen et qualité | heures + 1–5 | Non | Récupération (dim. 7) |  | 5 Quotidien | Stress perçu sur 4 semaines | 1–5 | Non | Récupération, conseils cortisol |  | 5 Quotidien | Gonflements (chevilles, visage), jambes lourdes | Jamais → souvent | Oui | Routine lymphatique, conseils sel et eau |  | 6 Nutrition | Repas par jour, horaires, cuisine soi-même ? | Choix | Non | Structure des repas proposée |  | 6 Nutrition | Régime ou exclusions (végé, halal, allergies) | Multi | Non | Aliments proposés |  | 6 Nutrition | Eau, alcool, sucre, aliments transformés | Fréquences | Oui | Conseils prioritaires |  | 6 Nutrition | Facilité à prendre ou perdre du poids (ressenti) | 1–5 | Oui | Point de départ du recalibrage |  | 7 Santé avancée | Prise de sang : cholestérol, glycémie, ferritine, vit. D | Valeurs | Oui | Signaux : cardio prioritaire, conseils alimentation |  | 7 Santé avancée | Tension artérielle, fréquence cardiaque au repos | Valeurs | Oui | Intensité du cardio, alerte si hors norme |  | 7 Santé avancée | % de gras mesuré (impédancemètre, DEXA) | % | Oui | Remplace l'estimation |  | 8 Objectifs | Corps visé | SEC, RECOMP, MASSE, ATHL, ESTH, SANTÉ | Non | Dimension 10 |  | 8 Objectifs | Poids ou tour de taille cible | Valeur | Oui | Calcul des délais |  | 8 Objectifs | Zones prioritaires | Carte du corps (max 3) | Oui | +volume sur ces muscles |  | 8 Objectifs | Compétences | Jusqu'à 3 | Oui | Dimension 11 |  | 9 Logistique | Lieu et matériel | Maison 0, haltères, élastiques, barre de traction, salle | Non | Dimension 12 |  | 9 Logistique | Jours et minutes disponibles max | 2–6 j, 30–90 min | Non | Plafond pour les options proposées | Après le bloc 9, l'app ne demande pas « combien de temps veux-tu y mettre ? » : elle affiche 3 options calculées (minimum, moyen, maximum) pour le rythme et le délai, dans la limite de ce que l'utilisateur a déclaré disponible. Voir la section Délais et rythmes.
## Règles d'entraînement

Le volume hebdomadaire par muscle est le principal levier : plus de séries donnent plus de croissance, avec des rendements décroissants (
- Pelland et al., méta-régression). Une revue situe l'optimum pratique autour de 12–20 séries par muscle et par semaine chez des hommes jeunes entraînés (
- PubMed 35291645). Le moteur part donc bas et monte par paliers.

### Volume de départ (séries directes par muscle et par semaine) | Niveau | Départ | Plafond | Montée |  | Débutant | 6–8 | 12 | +2 séries toutes les 3 semaines si progression et récupération OK |  | Intermédiaire | 10–12 | 18 | +2 toutes les 3 semaines |  | Avancé | 12–14 | 22 | +1 à 2 toutes les 2–3 semaines | Modulations : récupération R3 → plafond −25 % ; âge 45+ → plafond −15 % et 1 jour de repos de plus ; zones prioritaires → +2 à 4 séries, compensées ailleurs ; phase SEC → on garde le volume, on ne l'augmente pas.
### Séries, reps, repos et effort | Type d'exercice | Reps | Repos | Effort |  | Polyarticulaire lourd (squat, développé, tirage) | 4–8 | 2:00–3:00 | 1–3 reps en réserve (RPE 7–9) |  | Polyarticulaire modéré | 8–12 | 1:30–2:00 | 1–2 reps en réserve |  | Isolation | 10–20 | 1:00–1:30 | 0–2 reps en réserve |  | Puissance (sauts, sprints) | 3–6 | 2:00–3:00 | Vitesse maximale, jamais à l'échec | Repos : une méta-analyse 2024 trouve un léger avantage pour la croissance au-delà de 60 s, sans différence notable au-delà de 90 s ( - Singer et al. 2024). L'app ne descend donc pas sous 60 s, sauf en circuit cardio explicite. Tendance fibres : RAP → +20 % de séries dans les plages basses de reps ; LENT → +20 % dans les plages hautes. Le total ne change pas.
### Fréquence et split

Chaque muscle est travaillé 2 fois par semaine dès que possible ; à volume égal, la fréquence compte peu, mais elle répartit mieux les séries. | Jours / semaine | Split proposé |  | 2 | Full body A / B |  | 3 | Full body A / B / C |  | 4 | Haut / Bas × 2 |  | 5 | Haut / Bas / Push / Pull / Jambes |  | 6 | Push / Pull / Jambes × 2 | ### Progression et deload
- 
- 

Double progression : quand toutes les séries atteignent le haut de la plage de reps, la charge monte (+2,5 kg polyarticulaire, +1 kg isolation ; au poids du corps : variante plus dure).
- 

Blocs de 4 à 6 semaines, puis 1 semaine de deload (volume −40 %, même charge). R3 ou 45+ → bloc de 4 semaines.
- 

Changement de bloc : on garde les mouvements de base, on tourne 1 à 2 exercices d'isolation.

### Compétences (blocs ajoutés)

Chaque compétence est un module complet, pas un simple ajout de cardio : des exercices pour acquérir la compétence, et d'autres pour renforcer les tissus qui la rendent sûre (tendons, os, articulations). Les tendons et les os s'adaptent plus lentement que les muscles ; le moteur monte donc les impacts par paliers de 4 semaines, même si le muscle suit déjà.

Bases communes à tous les modules
- 
- 

Tendons : charges lourdes et lentes, et isométries tenues. La raideur des tendons augmente surtout avec des charges élevées, quel que soit le type de contraction (
- méta-analyse, PMC4532714), et la musculation est le stimulus le plus efficace (
- PMC9474511).
- 

Os : sauts et impacts, plus charges lourdes. Une méta-analyse trouve un gain de densité du col du fémur avec environ 50 sauts, 4 fois par semaine (
- Florence et al. 2024) ; la combinaison sauts + musculation semble la plus prometteuse (
- Sports Med 2009).

### Module Parkour / freerunning

Les blessures en parkour touchent surtout les chevilles (entorses) et les genoux, avec environ 1,7 blessure pour 1 000 h (
- Mov Sport Sci 2022) ; les urgences voient surtout des blessures dues aux réceptions ou aux chocs contre les obstacles (
- AJEM 2017). Le module vise donc d'abord les réceptions, les chevilles et les poignets. | Pilier | But | Exemples d'exercices | Progression |  | Réception et absorption | Encaisser les drops | Drops de hauteur croissante avec réception avant-pied silencieuse, squat excentrique lent, réception + roulade | +20–30 cm de hauteur par bloc si réceptions silencieuses et sans douleur |  | Chevilles et pieds | Tendons et ligaments solides | Mollets lourds lents, isométries sur pointe, sauts à la corde, équilibre unipodal, tibial antérieur | Charge + 5 %/semaine, impacts par paliers de 4 semaines |  | Poignets et avant-bras | Supporter appuis, passe-murailles, vaults | Pompes sur poings et paumes, rotations chargées, flexions/extensions de poignet, appuis en quadrupédie | Du sol au mur, puis aux barres |  | Puissance de jambes | Sauter haut et loin | Squat lourd, sauts en longueur et en hauteur, sauts de précision, bondissements | Peu de reps, récupération complète |  | Haut du corps et grip | Montées de mur, swings | Tractions, muscle-up, suspensions, « cat hang », dips | Du négatif au complet, puis lesté |  | Souplesse et flips | Amplitude pour les acrobaties | Grand écart, pont, ischios et hanches, tuck jumps, travail de rotation au sol puis à la fosse/au tapis | Les flips restent en environnement sécurisé (tapis, encadrement) |  | Endurance spécifique | Enchaîner les runs | Circuits d'obstacles 30–60 s, quadrupédie en continu, fractionné court | +1 tour par semaine |  | Os | Densité osseuse | Sauts et drops dosés, charges lourdes | Comme ci-dessus | Limite posée par l'app : elle ne programme pas la hauteur de drops au-delà de ce que l'utilisateur réussit déjà proprement, et rappelle que les flips s'apprennent avec un encadrement.
### Les autres modules | Compétence | Acquérir | Renforcer et protéger |  | Vitesse | Sprints courts 10–40 m, départs, gammes de course | Ischios (Nordic), mollets lourds, hanches |  | Endurance | 2–3 séances cardio surtout faciles, 1 fractionné | Mollets, tibial, pieds, gainage |  | Détente | Sauts variés, pliométrie, squat lourd, hip thrust | Tendons rotulien et d'Achille (isométries, charges lentes), réceptions |  | Os | Sauts dosés (~50, 4×/sem.), charges lourdes | Progression lente, calcium et vitamine D via l'alimentation |  | Mobilité / souplesse | Étirements actifs et passifs, mobilité chargée | Renforcement en fin d'amplitude |  | Grip | Suspensions, farmer walk, pinces | Poignets et avant-bras, fléchisseurs et extenseurs | ### Objectif ESTHÉTIQUE (« paraître musclé »)

Nouvel objectif, à côté de SEC, RECOMP, MASSE, ATHL et SANTÉ : priorité à l'apparence, sans viser force maximale, endurance ni souplesse.
- 
- 

Muscles prioritaires : épaules (faisceaux latéraux), dos large, haut des pectoraux, bras, abdominaux visibles ; pour un rendu en « V » ou en sablier selon la silhouette.
- 

Entraînement : surtout 8–15 reps, beaucoup d'isolation, repos 1:30–2:00, volume dans le haut de la plage du niveau sur les muscles prioritaires.
- 

Nutrition : viser un taux de gras bas (abdos visibles) ; donc souvent une phase RECOMP ou SEC d'abord, puis maintien.
- 

Cardio : le minimum pour la santé et la dépense, pas de module compétence imposé.
- 

Les routines du quotidien et la mobilité de base restent incluses, pour la santé et la posture.

## Règles de nutrition

Les calories viennent d'une formule de départ, puis l'app se recale toutes les 2 semaines sur le poids réel. C'est ce recalage qui rend le programme précis : aucune formule n'est exacte pour un individu (
- O'Neill et al. 2023).

1. Dépense de repos. Mifflin–St Jeor par défaut (
- Frankenfield et al. 2005) ; si le taux de gras est connu, une formule basée sur la masse maigre (Katch–McArdle).

2. Dépense totale = repos × facteur d'activité (quotidien + séances), de 1,3 (SED, 2 séances) à 1,8 (ACT, 5–6 séances).

3. Ajustement selon l'objectif | Objectif | Vitesse visée | Ajustement de départ |  | SEC | −0,5 à −1 % du poids / semaine ; −0,5 % ou moins si déjà sec | −15 à −25 % |  | RECOMP | Poids stable, tour de taille en baisse | −0 à −10 % |  | MASSE | Débutant +1 à 1,5 % / mois ; intermédiaire +0,5 à 1 % ; avancé +0,25 à 0,5 % | +5 à +15 % |  | ATHL / SANTÉ (ESTH : comme SEC ou RECOMP jusqu'au taux de gras visé, puis maintien) | Maintien | 0 % | Sources : 0,5–1 %/semaine en sèche pour garder le muscle ( - Helms et al. 2014), ≤ 0,5 % chez les très secs ( - Roberts et al. 2020) ; plus le taux de gras est élevé, plus le déficit peut être marqué ( - ISSN, régimes). Vitesses de prise : modèle d'Alan Aragon, repris par des coachs ( - RNT Fitness), qui le jugent un peu optimiste : l'app vise le bas de la fourchette. 4. Macros | Macro | Règle |  | Protéines | 1,6–2,0 g/kg en maintien ou prise ; 2,2–2,6 g/kg en sèche (bas de la fourchette ISSN de 2,3–3,1 g/kg de masse maigre) ( - ISSN protéines) |  | Lipides | 20–30 % des calories, jamais sous 0,6 g/kg |  | Glucides | Le reste ; plus haut les jours d'entraînement et pour les profils endurance |  | Répartition | 3 à 5 repas avec 0,25–0,4 g/kg de protéines chacun | 5. Recalage automatique. Toutes les 2 semaines, l'app compare la vitesse réelle (moyenne des pesées) à la vitesse visée. Trop lent ou trop rapide → ±100 à 200 kcal. C'est ce calcul qui attribue l'étiquette affichée « métabolisme rapide / normal / lent ». 6. Signaux santé (sans diagnostic) : rapport taille / hauteur ≥ 0,5 → priorité à la baisse du tour de taille ; gonflements + sel élevé → conseils sel, eau, potassium ; stress et sommeil faibles → déficit plus doux, routines de récupération.
## Délais et rythmes proposés

À la fin du questionnaire, l'app propose deux choix calculés, chacun en 3 options. Le rythme choisi modifie le délai : moins de séances = objectif atteint plus tard.

Choix 1 — Rythme (borné par la disponibilité déclarée et la récupération) | Option | Jours / semaine | Durée séance | Exercices / séance | Volume par muscle |  | Minimum | 2–3 | 30–45 min | 4–5 | Bas de la plage du niveau |  | Moyen | 3–4 | 45–60 min | 5–6 | Milieu de la plage |  | Maximum | 4–6 | 60–90 min | 6–8 | Haut de la plage, jamais au-delà du plafond R1/R2/R3 | Les routines du quotidien (5–15 min) s'ajoutent dans tous les cas. Choix 2 — Délai pour l'objectif chiffré (poids, tour de taille ou taux de gras cible) Vitesses : celles de la section Nutrition. Facteur de rythme k : 1,0 pour Maximum, 1,15 pour Moyen, 1,35 pour Minimum (approximation interne, à ajuster avec les données réelles des utilisateurs). Exemple de calcul, homme 80 kg, 22 % de gras estimé, objectif 15 % : masse maigre 62,4 kg, poids cible environ 73,4 kg, soit 6,6 kg à perdre. | Option | Vitesse | Délai (rythme Maximum) |  | Rapide | 0,8 kg / sem. (1 %) | ~ 8 semaines |  | Moyen | 0,6 kg / sem. | ~ 11 semaines |  | Doux | 0,4 kg / sem. | ~ 17 semaines | Pour les compétences (vitesse, détente, endurance), le délai est un cycle de 8, 12 ou 16 semaines avec un test de référence au début et à la fin, au lieu d'une promesse chiffrée. Un délai trop ambitieux pour le profil (ex. MASSE rapide chez un avancé) n'est pas proposé ; l'app explique pourquoi en une ligne.
## Programme d'entretien

Une fois l'objectif atteint et confirmé sur 2 semaines, l'app propose deux boutons : Entretenir ou Nouvel objectif. L'entretien demande beaucoup moins que la progression : force et taille musculaire peuvent se maintenir jusqu'à 32 semaines avec 1 séance et 1 série par exercice par semaine chez les plus jeunes, si l'intensité reste élevée ; les plus âgés ont besoin d'environ 2 séances et 2–3 séries (
- Spiering et al. 2021). | Paramètre | Entretien |  | Volume par muscle | Environ 1/3 du volume de progression, minimum 3–4 séries / semaine (6 si 45+) |  | Intensité | Inchangée : mêmes charges, même proximité de l'échec |  | Fréquence | 2–3 séances au choix (min / moyen / max comme à l'entrée) |  | Calories | Maintien recalé, après une remontée progressive de +100 kcal / semaine si on sort d'une sèche |  | Compétences | 1 séance qualité par semaine (ex. 1 fractionné, 1 séance sauts) |  | Contrôle | Pesée moyenne + tour de taille toutes les 2 semaines ; dérive > 2 % → l'app propose un mini-cycle correctif de 4 semaines | Chaque profil a donc deux programmes calculés dès le départ : progression et entretien. Le second est affiché en aperçu sur l'écran de résultat pour montrer « ce qui t'attend après ».
## Routines du quotidien

Pour les profils SED, la routine la mieux soutenue est simple : se lever et bouger 2 minutes toutes les 20–30 minutes, ce qui réduit la glycémie et l'insuline après les repas (
- méta-analyse PMC8343076). La marche légère fait mieux que rester debout (
- Sports Med 2022). | Routine | Pour qui | Contenu | Quand |  | Pauses actives | SED, MIX | 2 min de marche ou montées de genoux, toutes les 30 min | Journée de travail (rappel facultatif) |  | Posture / dos | SED, limitation DOS | Ouverture thoracique, chat-vache, rotations, gainage léger, étirement des fléchisseurs de hanche | 8 min, 1–2 fois / jour |  | Circulation (« lymphe ») | Gonflements, jambes lourdes, SED | Pompe des mollets, marche, respiration diaphragmatique, jambes surélevées | 5 min matin et soir |  | Mobilité | Tests de mobilité ratés | 3–4 exercices ciblés sur les tests échoués | 10 min, 3–5 fois / sem. |  | Récupération | R3, stress élevé | Respiration lente, marche dehors, routine de coucher | 5–10 min le soir | Note d'honnêteté : les preuves du « drainage lymphatique » chez une personne en bonne santé sont faibles. L'app parle donc de circulation et de mouvement ; elle oriente vers un médecin en cas de gonflement d'un seul côté, douloureux ou persistant.
## Résultat du test : archétypes et personnages

Le profil exact (le code) est unique ; le personnage, lui, vient d'une liste d'archétypes. L'app choisit l'archétype le plus proche du profil sur 5 dimensions clés : objectif, silhouette, fibres, compétences, niveau. Deux personnes avec le même personnage ont donc quand même des programmes différents.

Écran de résultat, dans cet ordre :
- 
- 

Image de couverture + nom du personnage + phrase d'accroche.
- 

Carte d'identité du profil : silhouette (ex. méso-endo), taux de gras estimé, fibres, métabolisme (« à confirmer dans 2 semaines »), récupération, niveau.
- 

Pourquoi ce programme : un paragraphe par dimension décisive, assemblé depuis des textes écrits à l'avance. Ex. « Tes fibres tirent vers le rapide : plus de séries lourdes de 4 à 6 reps. Tu es assis plus de 10 h : pauses actives et routine dos chaque jour. »
- 

Pourquoi cette nutrition, pourquoi ce rythme.
- 

Les choix rythme et délai (3 options chacun), puis le programme.
- 

Aperçu du programme d'entretien.

Première liste d'archétypes (à compléter ensemble) | Archétype | Personnage | Œuvre | Profil type |  | L'éclair | Killua Zoldyck | Hunter × Hunter | SEC ou ATHL, ecto-méso, fibres rapides, vitesse |  | L'acrobate | Levi Ackerman | L'Attaque des Titans | ATHL, méso compact, parkour, grip, mobilité |  | La combattante | Mikasa Ackerman | L'Attaque des Titans | F, ATHL ou SEC, méso, puissance |  | Le bosseur | Rock Lee | Naruto | Débutant déterminé, poids du corps, endurance |  | Le minimaliste | Saitama | One Punch Man | SANTÉ ou RECOMP, maison sans matériel, routine simple |  | Le colosse | All Might | My Hero Academia | MASSE, méso-endo, fibres rapides, salle |  | Le monstre | Yujiro Hanma | Baki | MASSE avancé, rythme maximum |  | Le polyvalent | Baki Hanma | Baki | ATHL avancé, force + vitesse + endurance |  | Le cogneur | Ippo Makunouchi | Hajime no Ippo | RECOMP, puissance + endurance, sports de combat |  | Le sauteur | Shoyo Hinata | Haikyu!! | Ecto, fibres rapides, détente |  | La force tranquille | Mash Burnedead | Mashle | MASSE ou force, poids du corps, rythme régulier |  | La guerrière | Maki Zenin | Jujutsu Kaisen | F, force + athlétisme, salle |  | La puissance cachée | Biscuit Krueger | Hunter × Hunter | F, MASSE ou force, apparence fine |  | Le cerveau qui s'y met | Senku Ishigami | Dr. Stone | SED, R3, reprise, santé d'abord |  | Le vieux maître | Tortue Géniale | Dragon Ball | 45+, entretien, os et mobilité | Ajout pour l'objectif ESTH : Le sculpté — Jotaro Kujo (JoJo's Bizarre Adventure), profil ESTH, méso, salle, priorité épaules / dos / bras. Images de couverture. Fournies par toi, comme les vidéos d'exercices (une bannière par archétype). Pour une app partagée, vérifie que chaque image est utilisable (licence ou création originale) ; l'app affiche un visuel neutre aux couleurs Aureus tant qu'une bannière manque.
## Sources
- 
- 

- Parnell et al. 2026, somatotype et réponse à l'entraînement (résumé Biolayne)
- 

- Hall et al. 2021, reps à 80 % du max et fibres musculaires
- 

- Topend Sports, test de composition des fibres (Pipes)
- 

- Pelland et al., volume, fréquence et hypertrophie (préprint)
- 

- Revue systématique, volumes et hypertrophie (PubMed 35291645)
- 

- Singer et al. 2024, temps de repos et hypertrophie
- 

- Spiering et al. 2021, dose minimale pour maintenir force et muscle
- 

- ISSN, protéines et exercice
- 

- ISSN, régimes et composition corporelle
- 

- Helms et al. 2014, nutrition en préparation physique
- 

- Roberts et al. 2020, nutrition des athlètes de physique
- 

- Trexler et al. 2014, adaptation métabolique
- 

- RNT Fitness, vitesses de prise musculaire (modèle Aragon)
- 

- Frankenfield et al. 2005, équations de métabolisme de repos
- 

- O'Neill et al. 2023, précision des équations chez les sportifs
- 

- Rapport tour de taille / taille, seuil 0,5 (PubMed 20819243)
- 

- Pauses dans la position assise, méta-analyse (PMC8343076)
- 

- Debout vs marche légère pendant les pauses (Sports Med 2022)
- 

- PAR-Q+ 2025, modèle du questionnaire de sécurité
- 
- 

- Adaptation des tendons à la charge, méta-analyse (PMC4532714)
- 

- Raideur et module des tendons selon l'entraînement (PMC9474511)
- 

- Florence et al. 2024, sauts et densité osseuse
- 

- Exercice et masse osseuse chez l'adulte (Sports Med 2009)
- 

- Blessures et habitudes d'entraînement en parkour (Mov Sport Sci 2022)
- 

- Blessures de parkour aux urgences, États-Unis 2009–2015 (AJEM 2017)
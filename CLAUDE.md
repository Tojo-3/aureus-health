# Aureus Health — notes de reprise

PWA d'entraînement + nutrition personnalisés (corps sain, fort, esthétique). Utilisateur francophone (répondre en français), pratiquant de parkour.
Live : https://tojo-3.github.io/aureus-health/ — déployé par GitHub Actions à chaque push sur `main`.

## Stack
Vite + React + TypeScript, CSS maison (`src/index.css`, thème sombre, accent lime `#C6FF3D`, Barlow Condensed + Inter), Dexie (IndexedDB, tout local), vite-plugin-pwa (`base: '/aureus-health/'`). i18n FR/EN maison (`src/lib/i18n.ts`). Pas de backend, pas d'IA à l'exécution : tout est déterministe.

## Règles métier
`docs/design.md` = copie du document de conception (source vivante : https://claude.ai/artifact/GzCM3KSipEDCL9iXzAP8oc). Lire la section utile, pas tout le fichier.

## Code
- `src/engine/questions.ts` : questionnaire (10 blocs, ~44 questions, `when` conditionnel, `skippable`). Les `id` sont lus par le moteur.
- `src/engine/profile.ts` : réponses → 13 dimensions + mesures (taux de gras US Navy/silhouette/IMC, somatotype, fibres, niveau, récup R1–R3, quotidien, limitations, phase), `profileCode()`.
- `src/engine/archetypes.ts` : 16 archétypes anime + score de correspondance. Bannières attendues dans `public/media/banners/<id>.jpg` (1200×400) ; visuel de secours sinon.
- `src/engine/plan.ts` : options rythme (min/avg/max), délais (fast/mid/slow ou cycle), nutrition, entretien.
- `src/engine/explain.ts` : libellés + paragraphes « pourquoi ».
- `src/engine/exercises.ts` : bibliothèque (~150 exos : créneau, type, muscles, matériel, niveau, articulations sollicitées, conseils FR/EN).
- `src/engine/program.ts` : générateur (split selon jours, choix d'exos selon matériel/niveau/blessures, séries par volume hebdo, reps/repos selon fibres et objectif, coupe pour tenir la durée, modules compétences, cardio, routines, deload, entretien) + `today()`.
- `src/lib/tracking.ts` : charges suggérées (double progression), brouillon de séance, pesées/tendance (régression sur 14 j), recalage calorique toutes les 2 semaines (±50–200 kcal), étiquette métabolisme (apport moyen − variation de poids vs formule).
- `src/screens/` : Welcome, Questionnaire, Result (profil + choix), Training (Aujourd'hui, Programme, Séance, Exercice, barre 5 onglets), Workout (séance en direct), Nutrition (journal, favoris, eau), Progress (pesées, courbe, délai réel, historique, passage en entretien), Summary, Settings.
- Clés KV : `answers`, `qIndex`, `completedAnswers`, `plan` ({rhythm, pace, at, mode}), `workoutDraft`, `calAdjust`, `metabolism`, `favMeals`, `water:<date>`. Tables : `sessions` (séances faites), `meals`, `measures`.

## Médias
- Vidéos : `public/media/exercises/<id-exercice>.mp4` ; bannières : `public/media/banners/<id-archétype>.jpg` (1200×400, recadrage centré).
- Détection automatique au build (module virtuel `virtual:aureus-media` dans vite.config.ts) : déposer le fichier suffit. Sans vidéo, la zone reste vide.
- Mis en cache au premier affichage (Workbox runtime), pas préchargés.
- Synchro depuis le PC : lister le dossier, ajouter les nouveaux fichiers dans `scripts/media_map.py` (id → nom MoveKit / numéro Vital ; créer l'exercice dans exercises.ts s'il n'existe pas), les stager, puis `python3 scripts/sync_media.py /mnt/user-data/uploads/animations`. Vérifier qu'aucune vidéo n'est orpheline (id sans exercice).

## Vérifier
`npm run build` ; tests du moteur : `npx tsx <script>` sur des personas ; rendu : `npx vite preview` + Playwright (injecter `completedAnswers` dans IndexedDB `aureus-health`/`kv`).

## Fait / à faire
1. ✅ Squelette PWA 2. ✅ Questionnaire 3. ✅ Moteur de profil + écran résultat 4. ✅ Bibliothèque d'exercices + générateur de programme + écrans
5. ✅ Suivi des séances (séries, charges suggérées, historique) 6. ✅ Nutrition (journal, eau, pesées, recalage, métabolisme, délai réel, passage en entretien)
- Pistes : base d'aliments, rappels, graphiques de charges par exercice, export CSV.
- Médias : l'utilisateur fournit bannières et vidéos (dossier PC `F:\tmp\tojoh\Downloads\Video\animations\`). Vérifier les licences avant d'en publier (le dépôt est public).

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
- `src/screens/` : Welcome, Questionnaire, Result (profil + choix + Valider → KV `plan`), Summary (réponses), Settings (langue, sauvegarde JSON).
- Clés KV : `answers`, `qIndex`, `completedAnswers`, `plan` ({rhythm, pace, at}).

## Vérifier
`npm run build` ; tests du moteur : `npx tsx <script>` sur des personas ; rendu : `npx vite preview` + Playwright (injecter `completedAnswers` dans IndexedDB `aureus-health`/`kv`).

## Fait / à faire
1. ✅ Squelette PWA 2. ✅ Questionnaire 3. ✅ Moteur de profil + écran résultat
4. ⏭ Bibliothèque d'exercices (muscles, matériel maison/salle, exclusions par blessure, emplacement vidéo `public/media/exercises/<id>.mp4` + animation bonhomme de secours) et générateur de séances (split par jours, séries/reps/repos, progression, deload, modules compétences, routines du quotidien, programme d'entretien).
5. Suivi des séances et de la nutrition, recalage calorique toutes les 2 semaines (étiquette métabolisme).
- Médias : l'utilisateur fournit bannières et vidéos (dossier PC `F:\tmp\tojoh\Downloads\Video\animations\`). Vérifier les licences avant d'en publier (le dépôt est public).

# Aureus Health

PWA d'entraînement et de nutrition personnalisés (FR / EN). Installable sur Android et iPhone, fonctionne hors ligne. Toutes les données restent sur l'appareil (IndexedDB), avec export / import de sauvegarde.

> Outil de coaching sportif et nutritionnel, pas un avis médical.

## Développement

```bash
npm install
npm run dev      # serveur local
npm run build    # build de production dans dist/
```

## Déploiement

Chaque push sur `main` déploie sur GitHub Pages via `.github/workflows/deploy.yml`.
Dans le dépôt : Settings → Pages → Source : **GitHub Actions**.

## Installer sur téléphone

- Android (Chrome) : menu ⋮ → « Installer l'application ».
- iPhone (Safari) : Partager → « Sur l'écran d'accueil ».

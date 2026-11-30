import { useSyncExternalStore } from 'react'

export type Lang = 'fr' | 'en'

const dict = {
  fr: {
    tagline: 'Entraînement et nutrition taillés pour ton corps.',
    start: 'Commencer le test',
    resume: 'Reprendre le test',
    disclaimer: "Aureus Health est un outil de coaching sportif et nutritionnel, pas un avis médical. En cas de douleur, de maladie, de grossesse, de traitement ou de doute, consulte un professionnel de santé avant de commencer.",
    disclaimerShort: 'Outil de coaching, pas un avis médical.',
    settings: 'Réglages',
    language: 'Langue',
    backup: 'Sauvegarde',
    backupHelp: "Tes données restent uniquement sur ce téléphone. Exporte une sauvegarde avant de changer de téléphone ou de vider le navigateur.",
    export: 'Exporter mes données',
    import: 'Importer une sauvegarde',
    importOk: 'Sauvegarde importée.',
    importError: "Ce fichier n'est pas une sauvegarde Aureus valide.",
    reset: 'Tout effacer',
    resetConfirm: 'Effacer toutes les données de cet appareil ? Cette action est définitive.',
    back: 'Retour',
    continue: 'Continuer',
    skip: 'Je ne sais pas / passer',
    comingSoon: 'Bientôt disponible',
    questionnaireSoon: 'Le questionnaire arrive à la prochaine étape.',
  },
  en: {
    tagline: 'Training and nutrition built for your body.',
    start: 'Start the test',
    resume: 'Resume the test',
    disclaimer: 'Aureus Health is a fitness and nutrition coaching tool, not medical advice. If you have pain, an illness, are pregnant, on treatment or unsure, talk to a health professional before you start.',
    disclaimerShort: 'Coaching tool, not medical advice.',
    settings: 'Settings',
    language: 'Language',
    backup: 'Backup',
    backupHelp: 'Your data stays on this phone only. Export a backup before switching phones or clearing your browser.',
    export: 'Export my data',
    import: 'Import a backup',
    importOk: 'Backup imported.',
    importError: 'This file is not a valid Aureus backup.',
    reset: 'Erase everything',
    resetConfirm: 'Erase all data on this device? This cannot be undone.',
    back: 'Back',
    continue: 'Continue',
    skip: "I don't know / skip",
    comingSoon: 'Coming soon',
    questionnaireSoon: 'The questionnaire comes in the next step.',
  },
} as const

export type Key = keyof typeof dict.fr

const KEY = 'aureus.lang'
let current: Lang = (() => {
  try { const v = localStorage.getItem(KEY); if (v === 'fr' || v === 'en') return v } catch { /* storage indisponible */ }
  return navigator.language?.startsWith('fr') ? 'fr' : 'en'
})()
const listeners = new Set<() => void>()

export function setLang(l: Lang) {
  current = l
  try { localStorage.setItem(KEY, l) } catch { /* ignore */ }
  document.documentElement.lang = l
  listeners.forEach((f) => f())
}

export function useI18n() {
  const lang = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, () => current)
  const t = (k: Key) => dict[lang][k]
  return { lang, t, setLang }
}

import { useI18n } from '../lib/i18n'
import { QUESTIONS, safetyFlag, type Answers } from '../engine/questions'
import Icon from '../components/Icon'

// Écran provisoire : récapitulatif des réponses, en attendant le moteur de profil.
export default function Summary({ answers, onBack, onRestart }: { answers: Answers; onBack: () => void; onRestart: () => void }) {
  const { lang } = useI18n()
  const fmt = (v: unknown): string => {
    if (v === '__skipped') return lang === 'fr' ? 'passé' : 'skipped'
    if (v === true) return lang === 'fr' ? 'oui' : 'yes'
    if (v === false) return lang === 'fr' ? 'non' : 'no'
    if (Array.isArray(v)) return v.join(', ')
    if (v && typeof v === 'object') return Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${k} ${x}`).join(' · ')
    return String(v ?? '—')
  }
  return (
    <main className="app">
      <div className="row">
        <button className="icon-btn" aria-label="back" onClick={onBack}><Icon name="back" /></button>
        <h1 className="display" style={{ fontSize: 30 }}>{lang === 'fr' ? 'Test terminé' : 'Test complete'}</h1>
      </div>
      <p className="muted small" style={{ margin: 0 }}>{lang === 'fr' ? 'Le calcul de ton profil arrive à la prochaine étape. Voici tes réponses enregistrées sur ce téléphone.' : 'Profile calculation comes in the next step. Here are your answers saved on this phone.'}</p>
      {safetyFlag(answers) && <div className="card small" style={{ borderColor: 'var(--danger)' }}>{lang === 'fr' ? 'Mode doux activé : demande l’accord de ton médecin.' : 'Gentle mode on: check with your doctor.'}</div>}
      <div className="card stack" style={{ gap: 8 }}>
        {QUESTIONS.filter((q) => q.id in answers).map((q) => (
          <div key={q.id} className="small" style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
            <span className="muted" style={{ flex: 1 }}>{q.title[lang]}</span>
            <span style={{ textAlign: 'right', maxWidth: '45%' }}>{fmt(answers[q.id])}</span>
          </div>
        ))}
      </div>
      <button className="btn btn-ghost" onClick={onRestart}>{lang === 'fr' ? 'Recommencer le test' : 'Restart the test'}</button>
    </main>
  )
}

import { useI18n } from '../lib/i18n'
import Icon from '../components/Icon'

export default function Placeholder({ onBack }: { onBack: () => void }) {
  const { t } = useI18n()
  return (
    <main className="app">
      <button className="icon-btn" aria-label={t('back')} onClick={onBack}><Icon name="back" /></button>
      <h1 className="display" style={{ fontSize: 34 }}>{t('comingSoon')}</h1>
      <p className="muted">{t('questionnaireSoon')}</p>
    </main>
  )
}

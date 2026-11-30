import { useI18n } from '../lib/i18n'
import Icon from '../components/Icon'
import logo from '../logo.png'

export default function Welcome({ started, onStart, onSettings }: { started: boolean; onStart: () => void; onSettings: () => void }) {
  const { t } = useI18n()
  return (
    <main className="app">
      <div className="row">
        <img src={logo} alt="" width={28} height={28} style={{ borderRadius: 6 }} />
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.14em' }}>AUREUS HEALTH</span>
        <span className="spacer" />
        <button className="icon-btn" aria-label={t('settings')} onClick={onSettings}><Icon name="gear" /></button>
      </div>
      <div className="spacer" />
      <div className="stack" style={{ gap: 14 }}>
        <h1 className="display" style={{ fontSize: 56 }}>Strong.<br />Healthy.<br /><span style={{ color: 'var(--accent)' }}>Aesthetic.</span></h1>
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>{t('tagline')}</p>
      </div>
      <div className="spacer" />
      <div className="card small muted">{t('disclaimer')}</div>
      <button className="btn btn-primary" onClick={onStart}>{started ? t('resume') : t('start')} <Icon name="arrow" size={16} /></button>
    </main>
  )
}

import { useRef, useState } from 'react'
import { useI18n, type Lang } from '../lib/i18n'
import { eraseAll, exportBackup, importBackup } from '../lib/db'
import Icon from '../components/Icon'

export default function Settings({ onBack }: { onBack: () => void }) {
  const { t, lang, setLang } = useI18n()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')

  async function doExport() {
    const blob = await exportBackup()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `aureus-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  async function doImport(f?: File) {
    if (!f) return
    try { await importBackup(f); setMsg(t('importOk')); setTimeout(() => location.reload(), 800) } catch { setMsg(t('importError')) }
  }
  async function doReset() {
    if (window.confirm(t('resetConfirm'))) { await eraseAll(); location.reload() }
  }

  return (
    <main className="app">
      <div className="row">
        <button className="icon-btn" aria-label={t('back')} onClick={onBack}><Icon name="back" /></button>
        <h1 className="display" style={{ fontSize: 30 }}>{t('settings')}</h1>
      </div>

      <section className="stack">
        <span className="eyebrow">{t('language')}</span>
        <div className="row">
          {(['fr', 'en'] as Lang[]).map((l) => (
            <button key={l} className="chip" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === 'fr' ? 'Français' : 'English'}</button>
          ))}
        </div>
      </section>

      <section className="stack">
        <span className="eyebrow">{t('backup')}</span>
        <p className="small muted" style={{ margin: 0 }}>{t('backupHelp')}</p>
        <button className="btn btn-ghost" onClick={doExport}>{t('export')}</button>
        <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}>{t('import')}</button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => doImport(e.target.files?.[0])} />
        {msg && <p className="small" role="status">{msg}</p>}
      </section>

      <div className="spacer" />
      <button className="btn btn-ghost" style={{ color: 'var(--danger)' }} onClick={doReset}>{t('reset')}</button>
      <p className="disclaimer">{t('disclaimerShort')}</p>
    </main>
  )
}

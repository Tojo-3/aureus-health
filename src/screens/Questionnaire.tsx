import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { getKV, setKV } from '../lib/db'
import { BLOCKS, safetyFlag, visibleQuestions, type Answers, type Question } from '../engine/questions'
import Icon from '../components/Icon'

const SKIP = '__skipped'

export default function Questionnaire({ onExit, onDone }: { onExit: () => void; onDone: (a: Answers) => void }) {
  const { t, lang } = useI18n()
  const [answers, setAnswers] = useState<Answers | null>(null)
  const [index, setIndex] = useState(0)
  const [showSafety, setShowSafety] = useState(false)

  useEffect(() => {
    Promise.all([getKV<Answers>('answers'), getKV<number>('qIndex')]).then(([a, i]) => { setAnswers(a ?? {}); setIndex(i ?? 0) })
  }, [])

  const list = useMemo(() => (answers ? visibleQuestions(answers) : []), [answers])
  if (!answers) return <main className="app" />

  const q = list[Math.min(index, list.length - 1)]
  const value = answers[q.id]

  function update(v: unknown) {
    const next = { ...answers, [q.id]: v }
    setAnswers(next)
    setKV('answers', next)
  }
  function go(step: number) {
    const ni = index + step
    if (ni < 0) return onExit()
    // fin du bloc sécurité : avertissement si au moins un oui
    if (step > 0 && q.block === 0 && list[ni]?.block !== 0 && safetyFlag(answers!) && !showSafety) { setShowSafety(true); return }
    setShowSafety(false)
    if (ni >= list.length) { setKV('qIndex', 0); return onDone(answers!) }
    setIndex(ni)
    setKV('qIndex', ni)
    window.scrollTo(0, 0)
  }

  const answered = isAnswered(q, value)
  const label = (x: { fr: string; en: string }) => x[lang]

  if (showSafety) {
    return (
      <main className="app">
        <span className="eyebrow">{label(BLOCKS[0])}</span>
        <h1 className="display" style={{ fontSize: 32 }}>{lang === 'fr' ? 'Demande l’accord de ton médecin' : 'Check with your doctor first'}</h1>
        <p className="muted" style={{ lineHeight: 1.5 }}>{lang === 'fr'
          ? 'Une de tes réponses demande un avis médical avant de commencer. Tu peux continuer le test : ton programme démarrera en mode doux. Une fois l’accord obtenu, tu pourras lever cette limite dans les réglages.'
          : 'One of your answers calls for medical advice before you start. You can carry on with the test: your programme will start in gentle mode. Once cleared, you can lift this limit in settings.'}</p>
        <div className="spacer" />
        <button className="btn btn-primary" onClick={() => go(1)}>{t('continue')}</button>
      </main>
    )
  }

  const blockQs = list.filter((x) => x.block === q.block)
  const posInBlock = blockQs.indexOf(q)

  return (
    <main className="app">
      <div className="row">
        <button className="icon-btn" aria-label={t('back')} onClick={() => go(-1)}><Icon name="back" /></button>
        <span className="small muted">{lang === 'fr' ? 'Étape' : 'Step'} {q.block + 1} / {BLOCKS.length} · {label(BLOCKS[q.block])}</span>
        <span className="spacer" />
        <span className="small muted">{index + 1}/{list.length}</span>
      </div>
      <div className="progress" style={{ gridTemplateColumns: `repeat(${BLOCKS.length}, 1fr)` }}>
        {BLOCKS.map((_, i) => <span key={i} className={i < q.block || (i === q.block && posInBlock >= 0) ? 'on' : ''} style={i === q.block ? { opacity: 0.5 + 0.5 * ((posInBlock + 1) / blockQs.length) } : undefined} />)}
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <h1 className="display" style={{ fontSize: 30 }}>{label(q.title)}</h1>
        {q.help && <p className="small muted" style={{ margin: 0 }}>{label(q.help)}</p>}
      </div>

      <QuestionInput q={q} value={value === SKIP ? undefined : value} onChange={update} lang={lang} />

      <div className="spacer" />
      <div className="stack" style={{ gap: 8 }}>
        <button className="btn btn-primary" disabled={!answered && value !== SKIP} onClick={() => go(1)}>{t('continue')}</button>
        {q.skippable && <button className="btn btn-ghost" onClick={() => { update(SKIP); setTimeout(() => go(1), 0) }}>{t('skip')}</button>}
      </div>
    </main>
  )
}

function isAnswered(q: Question, v: unknown): boolean {
  if (v === undefined || v === null || v === SKIP) return false
  if (q.type === 'multi') return Array.isArray(v) && v.length > 0
  if (q.type === 'numbers') {
    const o = v as Record<string, number | undefined>
    return q.fields.every((f) => typeof o[f.key] === 'number' && o[f.key]! >= f.min && o[f.key]! <= f.max)
  }
  return true
}

function QuestionInput({ q, value, onChange, lang }: { q: Question; value: unknown; onChange: (v: unknown) => void; lang: 'fr' | 'en' }) {
  if (q.type === 'yesno') {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {[true, false].map((b) => (
          <button key={String(b)} className="choice" aria-pressed={value === b} onClick={() => onChange(b)}>
            <span style={{ fontWeight: 600 }}>{b ? (lang === 'fr' ? 'Oui' : 'Yes') : (lang === 'fr' ? 'Non' : 'No')}</span>
          </button>
        ))}
      </div>
    )
  }
  if (q.type === 'single') {
    const compact = q.options.every((o) => o.label.fr.length <= 8)
    return (
      <div style={compact ? { display: 'grid', gridTemplateColumns: `repeat(${Math.min(q.options.length, 5)}, 1fr)`, gap: 8 } : { display: 'flex', flexDirection: 'column', gap: 8 }}>
        {q.options.map((o) => (
          <button key={o.value} className="choice" aria-pressed={value === o.value} onClick={() => onChange(o.value)} style={compact ? { alignItems: 'center', justifyContent: 'center' } : undefined}>
            <span style={{ fontWeight: 600 }}>{o.label[lang]}</span>
            {o.hint && <span className="small" style={{ opacity: 0.8 }}>{o.hint[lang]}</span>}
          </button>
        ))}
      </div>
    )
  }
  if (q.type === 'multi') {
    const sel = Array.isArray(value) ? (value as string[]) : []
    const toggle = (v: string) => {
      if (q.exclusive && v === q.exclusive) return onChange(sel.includes(v) ? [] : [v])
      let next = sel.filter((x) => x !== q.exclusive)
      next = next.includes(v) ? next.filter((x) => x !== v) : [...next, v]
      if (q.max && next.length > q.max) return
      onChange(next)
    }
    return (
      <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
        {q.options.map((o) => (
          <button key={o.value} className="chip" aria-pressed={sel.includes(o.value)} onClick={() => toggle(o.value)}>{o.label[lang]}</button>
        ))}
      </div>
    )
  }
  const vals = (value as Record<string, number | undefined>) ?? {}
  return (
    <div className="stack">
      {q.fields.map((f) => {
        const v = vals[f.key]
        const bad = typeof v === 'number' && (v < f.min || v > f.max)
        return (
          <div className="field" key={f.key}>
            <label htmlFor={`${q.id}-${f.key}`}>{f.label[lang]}</label>
            <div className="row" style={{ gap: 8 }}>
              <input id={`${q.id}-${f.key}`} className="input" style={{ flex: 1, borderColor: bad ? 'var(--danger)' : undefined }} type="number" inputMode="decimal"
                step={f.step ?? 1} min={f.min} max={f.max} value={v ?? ''}
                onChange={(e) => {
                  const raw = e.target.value.replace(',', '.')
                  onChange({ ...vals, [f.key]: raw === '' ? undefined : Number(raw) })
                }} />
              {f.unit && <span className="muted small" style={{ width: 44 }}>{f.unit}</span>}
            </div>
            {bad && <span className="small" style={{ color: 'var(--danger)' }}>{f.min}–{f.max} {f.unit}</span>}
          </div>
        )
      })}
    </div>
  )
}

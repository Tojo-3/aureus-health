// Séance en direct : chaque série se coche, charges et reps pré-remplies par la double progression.
import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { EX_BY_ID } from '../engine/exercises'
import { deloadSets, type Session, type Prescription } from '../engine/program'
import { fmtPresc } from '../lib/format'
import { dayKey, finishWorkout, getDraft, lastPerf, loadable, saveDraft, suggest, type Draft } from '../lib/tracking'
import Icon from '../components/Icon'

type Sug = Record<string, { kg?: number; note: { fr: string; en: string }; last?: string }>

export default function Workout({ session, deload, onBack, onExercise, onDone }: {
  session: Session; deload: boolean; onBack: () => void; onExercise: (x: Prescription) => void; onDone: () => void
}) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const [d, setD] = useState<Draft | null>(null)
  const [sug, setSug] = useState<Sug>({})
  const items = session.items.filter((x) => x.block !== 'warmup')
  const warm = session.items.filter((x) => x.block === 'warmup')

  useEffect(() => {
    getDraft().then((dr) => setD(dr && dr.sessionId === session.id ? dr : { sessionId: session.id, date: dayKey(), startedAt: Date.now(), entries: {} }))
    Promise.all(items.map(async (x) => {
      const e = EX_BY_ID[x.exId]
      const last = await lastPerf(x.exId)
      const s = suggest(e, x, last)
      const lastTxt = last ? last.sets.map((st) => st.kg ? `${st.kg}×${st.reps}` : st.sec ? `${st.sec}s` : st.min ? `${st.min}min` : `${st.reps}`).join(' · ') : undefined
      return [x.exId, { ...s, last: lastTxt }] as const
    })).then((r) => setSug(Object.fromEntries(r)))
  }, [session.id])

  if (!d) return null
  const update = (k: string, v: Partial<Draft['entries'][string]>) => {
    const next = { ...d, entries: { ...d.entries, [k]: { ...d.entries[k], ...v } } }
    setD(next); saveDraft(next)
  }
  const nSets = (x: Prescription) => (deload ? deloadSets(x) : x.sets)
  const total = items.reduce((t, x) => t + nSets(x), 0)
  const done = Object.values(d.entries).filter((v) => v.done).length

  return (
    <main className="app">
      <div className="row">
        <button className="icon-btn" aria-label="back" onClick={onBack}><Icon name="back" /></button>
        <span className="spacer" />
        <span className="small muted">{done}/{total} {fr ? 'séries' : 'sets'}</span>
      </div>
      <h1 className="display" style={{ fontSize: 34 }}>{session.title[lang]}</h1>
      <div className="progress" style={{ gridTemplateColumns: '1fr' }}><span className="on" style={{ width: `${(done / Math.max(1, total)) * 100}%` }} /></div>

      {warm.length > 0 && <div className="card small muted">{fr ? 'Échauffement : ' : 'Warm-up: '}{warm.map((x) => `${EX_BY_ID[x.exId].name[lang]} (${fmtPresc(x, lang).dose})`).join(', ')}</div>}

      {items.map((x) => {
        const e = EX_BY_ID[x.exId]
        const f = fmtPresc(x, lang, deload)
        const s = sug[x.exId]
        const kgOn = loadable(e)
        const unit = x.minutes ? 'min' : x.seconds ? 'sec' : x.meters ? 'm' : 'reps'
        return (
          <section key={x.exId} className="card stack" style={{ gap: 8 }}>
            <button className="row ex-head" onClick={() => onExercise(x)}>
              <b style={{ flex: 1, textAlign: 'left' }}>{e.name[lang]}</b><Icon name="chevron" size={16} />
            </button>
            <div className="small muted">{[f.dose, f.rest, f.effort].filter(Boolean).join(' · ')}</div>
            {s?.last && <div className="small">{fr ? 'Dernière fois : ' : 'Last time: '}{s.last}</div>}
            {s?.note[lang] && <div className="small" style={{ color: 'var(--accent)' }}>{s.note[lang]}</div>}
            {Array.from({ length: nSets(x) }, (_, i) => {
              const k = `${x.exId}#${i + 1}`
              const v = d.entries[k] ?? {}
              const target = x.reps ? x.reps[1] : x.seconds ?? x.minutes ?? x.meters
              const field = unit === 'min' ? 'min' : unit === 'sec' ? 'sec' : 'reps'
              return (
                <div key={k} className={`set-row ${v.done ? 'done' : ''}`}>
                  <span className="set-n">{i + 1}</span>
                  {kgOn && <label className="set-in"><input inputMode="decimal" type="number" step="0.5" placeholder={String((i > 0 ? d.entries[`${x.exId}#${i}`]?.kg : undefined) ?? s?.kg ?? 'kg')} value={v.kg ?? ''} onChange={(ev) => update(k, { kg: ev.target.value === '' ? undefined : Number(ev.target.value) })} /><span>kg</span></label>}
                  <label className="set-in"><input inputMode="numeric" type="number" placeholder={String(target ?? '')} value={(v as Record<string, number | undefined>)[field] ?? ''} onChange={(ev) => update(k, { [field]: ev.target.value === '' ? undefined : Number(ev.target.value) })} /><span>{unit === 'reps' ? (fr ? 'reps' : 'reps') : unit}</span></label>
                  <button className="set-ok" aria-pressed={!!v.done} aria-label="done" onClick={() => update(k, {
                    done: !v.done,
                    kg: v.kg ?? (kgOn ? (i > 0 ? d.entries[`${x.exId}#${i}`]?.kg : undefined) ?? s?.kg : undefined),
                    [field]: (v as Record<string, number | undefined>)[field] ?? target,
                  })}><Icon name="check" size={18} /></button>
                </div>
              )
            })}
          </section>
        )
      })}

      <button className="btn btn-primary" disabled={done === 0} onClick={async () => { await finishWorkout(d, session.title[lang]); onDone() }}>
        {fr ? 'Terminer la séance' : 'Finish session'}
      </button>
      <button className="btn btn-ghost" onClick={async () => { await saveDraft(null); onBack() }}>{fr ? 'Abandonner' : 'Discard'}</button>
    </main>
  )
}

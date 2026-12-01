// Suivi : pesées et tendance, délai réel, séances réalisées.
import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { db, getKV, type Measure, type SessionLog } from '../lib/db'
import { addDays, avgLast, dayKey, slopeKgPerWeek, weights, type Metabolism } from '../lib/tracking'

export default function Progress({ targetKg, targetKgWk, weekly, mode, onMaintenance }: {
  targetKg: number | null; targetKgWk: number; weekly: number; mode: 'progression' | 'maintenance'; onMaintenance: () => void
}) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const [pts, setPts] = useState<Measure[]>([])
  const [logs, setLogs] = useState<SessionLog[]>([])
  const [w, setW] = useState('')
  const [waist, setWaist] = useState('')
  const [meta, setMeta] = useState<Metabolism | null>(null)

  const load = async () => {
    setPts(await weights(120))
    setLogs(await db.sessions.orderBy('date').reverse().limit(30).toArray())
    setMeta((await getKV<Metabolism>('metabolism')) ?? null)
  }
  useEffect(() => { load() }, [])

  const avg = avgLast(pts)
  const slope = slopeKgPerWeek(pts.filter((p) => p.date >= addDays(dayKey(), -21)))
  const weekStart = addDays(dayKey(), -((new Date().getDay() + 6) % 7))
  const thisWeek = logs.filter((x) => x.date >= weekStart).length
  const reached = mode === 'progression' && targetKg !== null && avg !== null && (targetKgWk < 0 ? avg <= targetKg + 0.3 : targetKgWk > 0 ? avg >= targetKg - 0.3 : false)
  const eta = targetKg !== null && avg !== null && slope && Math.sign(slope) === Math.sign(targetKg - avg) ? Math.ceil(Math.abs(targetKg - avg) / Math.abs(slope)) : null

  // Courbe : pesées + moyenne glissante 7 points
  const W = 340, H = 120
  const ys = pts.map((p) => p.weightKg as number)
  const lo = Math.min(...ys, targetKg ?? Infinity) - 0.5, hi = Math.max(...ys, targetKg ?? -Infinity) + 0.5
  const X = (i: number) => (pts.length < 2 ? W / 2 : (i / (pts.length - 1)) * (W - 10) + 5)
  const Y = (v: number) => H - 8 - ((v - lo) / Math.max(0.1, hi - lo)) * (H - 16)
  const ma = ys.map((_, i) => { const s = ys.slice(Math.max(0, i - 6), i + 1); return s.reduce((a, b) => a + b) / s.length })

  return (
    <main className="app with-nav">
      <h1 className="display" style={{ fontSize: 34 }}>{fr ? 'Suivi' : 'Progress'}</h1>

      {reached && <div className="card stack" style={{ borderColor: 'var(--accent)', gap: 8 }}>
        <b>{fr ? 'Objectif atteint !' : 'Goal reached!'}</b>
        <span className="small">{fr ? 'Confirme sur 2 semaines, puis passe en entretien (ou choisis un nouvel objectif en refaisant le test).' : 'Confirm over 2 weeks, then switch to maintenance (or pick a new goal by retaking the test).'}</span>
        <button className="btn btn-primary" onClick={onMaintenance}>{fr ? 'Passer en entretien' : 'Switch to maintenance'}</button>
      </div>}

      <section className="card stack" style={{ gap: 10 }}>
        <div className="eyebrow">{fr ? 'Pesée du jour' : 'Today’s weigh-in'}</div>
        <div className="macro-row" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
          <input className="input" inputMode="decimal" type="number" step="0.1" placeholder={fr ? 'Poids kg' : 'Weight kg'} value={w} onChange={(e) => setW(e.target.value)} />
          <input className="input" inputMode="decimal" type="number" step="0.5" placeholder={fr ? 'Taille cm (opt.)' : 'Waist cm (opt.)'} value={waist} onChange={(e) => setWaist(e.target.value)} />
          <button className="btn btn-primary" disabled={!w} onClick={async () => {
            const today = dayKey()
            const ex = await db.measures.where('date').equals(today).first()
            const m: Measure = { date: today, weightKg: Number(w), ...(waist ? { waistCm: Number(waist) } : {}) }
            if (ex?.id) await db.measures.update(ex.id, m); else await db.measures.add(m)
            setW(''); setWaist(''); load()
          }}>OK</button>
        </div>
        <span className="small muted">{fr ? 'Le matin, à jeun, après les toilettes. 3 à 4 fois par semaine suffisent.' : 'Morning, fasted, after the bathroom. 3–4 times a week is enough.'}</span>
      </section>

      {pts.length > 0 && <section className="card stack" style={{ gap: 8 }}>
        <div className="row"><span className="eyebrow">{fr ? 'Poids' : 'Weight'}</span><span className="spacer" /><b>{avg} kg</b><span className="small muted">&nbsp;{fr ? 'moy. 7 j' : '7-d avg'}</span></div>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label="weight chart">
          {targetKg !== null && <line x1="0" x2={W} y1={Y(targetKg)} y2={Y(targetKg)} stroke="var(--accent)" strokeDasharray="4 4" strokeWidth="1" opacity=".6" />}
          {pts.map((p, i) => <circle key={p.date} cx={X(i)} cy={Y(p.weightKg as number)} r="2.5" fill="var(--muted)" />)}
          {pts.length > 1 && <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" points={ma.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} />}
        </svg>
        <div className="small muted">
          {slope !== null ? `${fr ? 'Tendance' : 'Trend'} ${slope > 0 ? '+' : ''}${Math.round(slope * 100) / 100} kg/${fr ? 'sem.' : 'wk'} · ${fr ? 'objectif' : 'target'} ${targetKgWk > 0 ? '+' : ''}${targetKgWk} kg/${fr ? 'sem.' : 'wk'}` : (fr ? 'Tendance disponible après 4 pesées sur 10 jours.' : 'Trend available after 4 weigh-ins over 10 days.')}
          {eta !== null && targetKg !== null && <> · {fr ? `objectif ${targetKg} kg dans ~${eta} sem.` : `${targetKg} kg in ~${eta} wks`}</>}
        </div>
      </section>}

      <div className="stat-grid">
        <div className="card stat"><div className="eyebrow">{fr ? 'Cette sem.' : 'This week'}</div><div className="stat-v">{thisWeek}/{weekly}</div></div>
        <div className="card stat"><div className="eyebrow">{fr ? 'Séances' : 'Sessions'}</div><div className="stat-v">{logs.length}{logs.length === 30 ? '+' : ''}</div></div>
        <div className="card stat"><div className="eyebrow">{fr ? 'Métabolisme' : 'Metabolism'}</div><div className="stat-v">{meta ? { fast: fr ? 'Rapide' : 'Fast', normal: 'Normal', slow: fr ? 'Lent' : 'Slow' }[meta] : (fr ? 'En calcul' : 'Pending')}</div></div>
      </div>
      {!meta && <div className="small muted">{fr ? 'Le métabolisme se calcule après 2 semaines de pesées et au moins 10 jours de repas notés.' : 'Metabolism is computed after 2 weeks of weigh-ins and at least 10 days of logged meals.'}</div>}

      <section className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">{fr ? 'Historique' : 'History'}</div>
        {logs.length === 0 && <div className="small muted">{fr ? 'Aucune séance enregistrée. Ouvre la séance du jour et coche tes séries.' : 'No sessions logged yet. Open today’s session and tick your sets.'}</div>}
        {logs.map((g) => {
          const vol = g.sets.reduce((t, s) => t + (s.kg ?? 0) * (s.reps ?? 0), 0)
          return (
            <div key={g.id} className="card row" style={{ gap: 10 }}>
              <div style={{ flex: 1 }}><b>{g.title}</b><div className="small muted">{new Date(g.date + 'T12:00:00').toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short' })} · {g.sets.length} {fr ? 'séries' : 'sets'}{g.minutes ? ` · ${g.minutes} min` : ''}</div></div>
              {vol > 0 && <span className="small muted">{Math.round(vol)} kg</span>}
            </div>
          )
        })}
      </section>
    </main>
  )
}

// Nutrition : objectifs du jour (recalés toutes les 2 semaines), journal des repas, favoris, eau.
import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { db, getKV, setKV, type MealLog } from '../lib/db'
import type { Nutrition as N } from '../engine/plan'
import { addDays, dayKey, recalibrate, type CalAdjust } from '../lib/tracking'
import Icon from '../components/Icon'

type Fav = Omit<MealLog, 'id' | 'date'>

export default function Nutrition({ base, start, targetKgWk, weightKg }: { base: N; start: string; targetKgWk: number; weightKg: number }) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const [day, setDay] = useState(dayKey())
  const [meals, setMeals] = useState<MealLog[]>([])
  const [favs, setFavs] = useState<Fav[]>([])
  const [water, setWater] = useState(0)
  const [adj, setAdj] = useState<{ adj: CalAdjust; daysLeft: number } | null>(null)
  const [form, setForm] = useState<{ name: string; kcal: string; p: string; c: string; f: string; fav: boolean } | null>(null)

  const load = async () => {
    setMeals(await db.meals.where('date').equals(day).toArray())
    setWater((await getKV<number>(`water:${day}`)) ?? 0)
  }
  useEffect(() => { load() }, [day])
  useEffect(() => {
    getKV<Fav[]>('favMeals').then((f) => setFavs(f ?? []))
    recalibrate(start, targetKgWk, base.tdee).then(setAdj)
  }, [])

  const extra = adj?.adj.kcal ?? 0
  const kcal = base.kcal + extra
  const carbs = Math.max(0, base.carbs + Math.round(extra / 4))
  const tot = meals.reduce((t, m) => ({ kcal: t.kcal + m.kcal, p: t.p + (m.proteinG ?? 0), c: t.c + (m.carbsG ?? 0), f: t.f + (m.fatG ?? 0) }), { kcal: 0, p: 0, c: 0, f: 0 })
  const glasses = Math.round((weightKg * 35) / 250)
  const bars: [string, number, number, string][] = [
    ['kcal', tot.kcal, kcal, ''], [fr ? 'Protéines' : 'Protein', tot.p, base.protein, 'g'], [fr ? 'Glucides' : 'Carbs', tot.c, carbs, 'g'], [fr ? 'Lipides' : 'Fat', tot.f, base.fat, 'g'],
  ]
  const add = async (m: Fav) => { await db.meals.add({ ...m, date: day }); load() }
  const label = day === dayKey() ? (fr ? 'Aujourd’hui' : 'Today') : day === addDays(dayKey(), -1) ? (fr ? 'Hier' : 'Yesterday') : new Date(day + 'T12:00:00').toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'short' })

  return (
    <main className="app with-nav">
      <h1 className="display" style={{ fontSize: 34 }}>{fr ? 'Nutrition' : 'Nutrition'}</h1>
      <div className="row">
        <button className="icon-btn" aria-label="prev" onClick={() => setDay(addDays(day, -1))}><Icon name="back" /></button>
        <b style={{ flex: 1, textAlign: 'center' }}>{label}</b>
        <button className="icon-btn" aria-label="next" disabled={day >= dayKey()} onClick={() => setDay(addDays(day, 1))}><Icon name="chevron" /></button>
      </div>

      <section className="card stack" style={{ gap: 10 }}>
        {bars.map(([k, v, t, u]) => (
          <div key={k} className="stack" style={{ gap: 4 }}>
            <div className="row small"><span>{k}</span><span className="spacer" /><b>{Math.round(v)}</b><span className="muted">&nbsp;/ {t}{u}</span></div>
            <div className="bar"><span style={{ width: `${Math.min(100, (v / Math.max(1, t)) * 100)}%`, background: v > t * 1.08 ? 'var(--danger)' : undefined }} /></div>
          </div>
        ))}
      </section>

      {adj && <div className="card small" style={{ lineHeight: 1.45 }}>
        {adj.adj.lastMsg?.[lang] ? <>{adj.adj.lastMsg[lang]}<br /></> : null}
        <span className="muted">{adj.daysLeft > 0
          ? (fr ? `Prochain recalage dans ${adj.daysLeft} j. Pèse-toi 3 à 4 matins par semaine.` : `Next recalibration in ${adj.daysLeft} d. Weigh in 3–4 mornings a week.`)
          : (fr ? 'Recalage en attente de pesées.' : 'Recalibration waiting for weigh-ins.')}
        {extra !== 0 && (fr ? ` Ajustement cumulé : ${extra > 0 ? '+' : ''}${extra} kcal.` : ` Total adjustment: ${extra > 0 ? '+' : ''}${extra} kcal.`)}</span>
      </div>}

      <section className="stack" style={{ gap: 8 }}>
        <div className="row"><span className="eyebrow">{fr ? 'Repas' : 'Meals'}</span><span className="spacer" />
          <button className="chip" aria-pressed="true" onClick={() => setForm({ name: '', kcal: '', p: '', c: '', f: '', fav: false })}><Icon name="plus" size={14} /> {fr ? 'Ajouter' : 'Add'}</button></div>
        {meals.length === 0 && <div className="small muted">{fr ? 'Aucun repas noté.' : 'No meals logged.'}</div>}
        {meals.map((m) => (
          <div key={m.id} className="card row" style={{ gap: 8 }}>
            <div style={{ flex: 1 }}><b>{m.name}</b><div className="small muted">{m.kcal} kcal · P {m.proteinG ?? 0} · G {m.carbsG ?? 0} · L {m.fatG ?? 0}</div></div>
            <button className="icon-btn" aria-label="delete" onClick={async () => { await db.meals.delete(m.id!); load() }}><Icon name="close" size={16} /></button>
          </div>
        ))}
        {favs.length > 0 && <div className="chips">{favs.map((f, i) => (
          <button key={i} className="chip" onClick={() => add(f)}>+ {f.name}</button>
        ))}</div>}
      </section>

      {form && <section className="card stack" style={{ gap: 8 }}>
        <input className="input" placeholder={fr ? 'Nom (ex. Riz poulet)' : 'Name (e.g. Chicken rice)'} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="macro-row">
          {(['kcal', 'p', 'c', 'f'] as const).map((k) => (
            <input key={k} className="input" inputMode="numeric" type="number" placeholder={{ kcal: 'kcal', p: fr ? 'Prot. g' : 'Prot. g', c: fr ? 'Gluc. g' : 'Carbs g', f: fr ? 'Lip. g' : 'Fat g' }[k]} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          ))}
        </div>
        <label className="row small"><input type="checkbox" checked={form.fav} onChange={(e) => setForm({ ...form, fav: e.target.checked })} /> {fr ? 'Garder en favori' : 'Save as favourite'}</label>
        <div className="row">
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setForm(null)}>{fr ? 'Annuler' : 'Cancel'}</button>
          <button className="btn btn-primary" style={{ flex: 1 }} disabled={!form.name || !form.kcal} onClick={async () => {
            const m: Fav = { name: form.name, kcal: Number(form.kcal), proteinG: Number(form.p) || 0, carbsG: Number(form.c) || 0, fatG: Number(form.f) || 0 }
            await add(m)
            if (form.fav) { const nf = [...favs.filter((x) => x.name !== m.name), m].slice(-12); setFavs(nf); setKV('favMeals', nf) }
            setForm(null)
          }}>{fr ? 'Ajouter' : 'Add'}</button>
        </div>
      </section>}

      <section className="card stack" style={{ gap: 8 }}>
        <div className="row"><span className="eyebrow">{fr ? 'Eau' : 'Water'}</span><span className="spacer" /><span className="small muted">{water}/{glasses} × 250 ml</span></div>
        <div className="water">{Array.from({ length: glasses }, (_, i) => (
          <button key={i} className={i < water ? 'on' : ''} aria-label={`${i + 1}`} onClick={async () => { const v = i < water ? i : i + 1; setWater(v); await setKV(`water:${day}`, v) }} />
        ))}</div>
      </section>
      <p className="disclaimer">{fr ? 'Repères de coaching, pas un avis médical ni diététique.' : 'Coaching guidance, not medical or dietetic advice.'}</p>
    </main>
  )
}

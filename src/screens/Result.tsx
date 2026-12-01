import { useMemo, useState } from 'react'
import { useI18n } from '../lib/i18n'
import type { Answers } from '../engine/questions'
import { computeProfile, profileCode } from '../engine/profile'
import { matchArchetype } from '../engine/archetypes'
import { rhythmOptions, timelineOptions, nutrition, maintenance, type Tier, type Pace } from '../engine/plan'
import { whyTraining, whyNutrition, SOMATO_LABEL, FIBER_LABEL, LEVEL_LABEL, RECOVERY_LABEL, PHASE_LABEL } from '../engine/explain'
import { setKV } from '../lib/db'
import Icon from '../components/Icon'
import { BANNERS } from 'virtual:aureus-media'

export interface PlanChoice { rhythm: Tier; pace: Pace; at: string; mode?: 'progression' | 'maintenance' }

export default function Result({ answers, initial, metabolism, onBack, onAnswers, onSettings, onConfirm }: {
  answers: Answers; metabolism?: 'fast' | 'normal' | 'slow' | null; initial?: PlanChoice | null; onBack: () => void; onAnswers: () => void; onSettings: () => void; onConfirm: (c: PlanChoice) => void
}) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const p = useMemo(() => computeProfile(answers), [answers])
  const { best: arch } = useMemo(() => matchArchetype(p), [p])
  const rhythms = useMemo(() => rhythmOptions(p), [p])
  const [tier, setTier] = useState<Tier>(initial?.rhythm ?? (rhythms.find((r) => r.tier === 'avg') ? 'avg' : rhythms[0].tier))
  const r = rhythms.find((x) => x.tier === tier) ?? rhythms[0]
  const timelines = useMemo(() => timelineOptions(p, r.tier), [p, r.tier])
  const [pace, setPace] = useState<Pace>(initial?.pace ?? 'mid')
  const tl = timelines.find((t) => t.pace === pace) ?? timelines[0]
  const n = nutrition(p, r.days)
  const m = maintenance(p, r)
  const [imgOk, setImgOk] = useState(BANNERS.has(arch.id))
  const tierLabel: Record<Tier, string> = { min: fr ? 'Minimum' : 'Minimum', avg: fr ? 'Moyen' : 'Average', max: fr ? 'Maximum' : 'Maximum' }
  const paceLabel: Record<Pace, string> = { fast: fr ? 'Rapide' : 'Fast', mid: fr ? 'Moyen' : 'Medium', slow: fr ? 'Doux' : 'Gentle' }

  const stats: [string, string][] = [
    [fr ? 'Silhouette' : 'Build', SOMATO_LABEL[p.somato][lang]],
    [fr ? 'Taux de gras' : 'Body fat', `~${Math.round(p.bodyFat)} %`],
    [fr ? 'Fibres' : 'Fibres', FIBER_LABEL[p.fiber][lang]],
    [fr ? 'Métabolisme' : 'Metabolism', metabolism ? { fast: fr ? 'Rapide' : 'Fast', normal: 'Normal', slow: fr ? 'Lent' : 'Slow' }[metabolism] : (fr ? 'À confirmer (2 sem.)' : 'To confirm (2 wks)')],
    [fr ? 'Récupération' : 'Recovery', RECOVERY_LABEL[p.recovery][lang]],
    [fr ? 'Niveau' : 'Level', LEVEL_LABEL[p.level][lang]],
  ]

  return (
    <main className={`app${initial ? ' with-nav' : ''}`} style={{ paddingTop: 0 }}>
      <div className="banner">
        {imgOk
          ? <img src={`${import.meta.env.BASE_URL}media/banners/${arch.id}.jpg`} alt="" onError={() => setImgOk(false)} />
          : <div className="banner-fallback display">{arch.character.split(' ')[0]}</div>}
        <div className="banner-fade" />
        <div className="row banner-bar">
          {!initial && <button className="icon-btn" aria-label="back" onClick={onBack}><Icon name="back" /></button>}
          <span className="spacer" />
          <button className="icon-btn" aria-label="settings" onClick={onSettings}><Icon name="gear" /></button>
        </div>
        <span className="pill">{fr ? 'TON PROFIL' : 'YOUR PROFILE'}</span>
      </div>

      <div className="stack" style={{ gap: 4 }}>
        <h1 className="display" style={{ fontSize: 40, margin: 0 }}>{arch.name[lang].toUpperCase()}</h1>
        <div className="muted small">{arch.character} · {arch.work}</div>
        <p style={{ margin: '6px 0 0' }}>{arch.tagline[lang]}</p>
      </div>

      {p.safety && <div className="card small" style={{ borderColor: 'var(--danger)' }}>{fr ? 'Mode doux activé : rythme et délais limités. Demande l’accord de ton médecin avant d’augmenter.' : 'Gentle mode on: pace and timelines are capped. Check with your doctor before increasing.'}</div>}

      <div className="stat-grid">
        {stats.map(([k, v]) => <div key={k} className="card stat"><div className="eyebrow">{k}</div><div className="stat-v">{v}</div></div>)}
      </div>
      <div className="small muted code">{profileCode(p, r.days, r.minutes)}</div>

      <section className="stack">
        <div className="eyebrow">{fr ? 'Pourquoi ce programme' : 'Why this program'}</div>
        {whyTraining(p).map((w, i) => <div key={i} className="card why"><b>{w.title[lang]}</b><span>{w.text[lang]}</span></div>)}
      </section>

      <section className="stack">
        <div className="eyebrow">{fr ? 'Ta nutrition de départ' : 'Your starting nutrition'} · {PHASE_LABEL[p.phase][lang]}</div>
        <div className="macro-row">
          <div className="card stat"><div className="eyebrow">kcal</div><div className="stat-v">{n.kcal}</div></div>
          <div className="card stat"><div className="eyebrow">{fr ? 'Prot.' : 'Prot.'}</div><div className="stat-v">{n.protein} g</div></div>
          <div className="card stat"><div className="eyebrow">{fr ? 'Gluc.' : 'Carbs'}</div><div className="stat-v">{n.carbs} g</div></div>
          <div className="card stat"><div className="eyebrow">{fr ? 'Lip.' : 'Fat'}</div><div className="stat-v">{n.fat} g</div></div>
        </div>
        {whyNutrition(p, n).map((w, i) => <div key={i} className="card why"><b>{w.title[lang]}</b><span>{w.text[lang]}</span></div>)}
      </section>

      <section className="stack">
        <div className="eyebrow">{fr ? 'Choisis ton rythme' : 'Pick your pace'}</div>
        {rhythms.map((x) => (
          <button key={x.tier} className="choice" aria-pressed={x.tier === tier} onClick={() => setTier(x.tier)}>
            <b>{tierLabel[x.tier]}</b>
            <div className="small">{x.days} {fr ? 'jours/sem.' : 'days/wk'} · {x.minutes} min · {x.exercises} {fr ? 'exercices' : 'exercises'} · {x.setsPerMuscle} {fr ? 'séries/muscle/sem.' : 'sets/muscle/wk'}</div>
          </button>
        ))}
        <div className="small muted">{fr ? '+ routines du quotidien (5 à 15 min), quel que soit le rythme.' : '+ daily routines (5–15 min), whatever the pace.'}</div>
      </section>

      <section className="stack">
        <div className="eyebrow">{tl.kind === 'cycle' ? (fr ? 'Durée du cycle' : 'Cycle length') : (fr ? 'Délai pour ton objectif' : 'Time to your goal')}</div>
        {timelines.map((t) => (
          <button key={t.pace} className="choice" aria-pressed={t.pace === tl.pace} onClick={() => setPace(t.pace)}>
            <b>{paceLabel[t.pace]} · ~{t.weeks} {fr ? 'semaines' : 'weeks'}</b>
            <div className="small">{t.kind === 'cycle'
              ? (fr ? 'Test de référence au début et à la fin du cycle.' : 'Benchmark test at the start and end of the cycle.')
              : `${t.kind === 'loss' ? '−' : '+'}${t.kgPerWeek} kg/${fr ? 'sem.' : 'wk'} → ${t.targetKg} kg`}</div>
          </button>
        ))}
        {tl.kind !== 'cycle' && <div className="small muted">{fr ? 'Estimation : le délai réel se recale toutes les 2 semaines. Un rythme plus bas allonge le délai.' : 'Estimate: the real timeline is recalibrated every 2 weeks. A lower pace extends it.'}</div>}
      </section>

      <section className="card stack" style={{ gap: 6 }}>
        <div className="eyebrow">{fr ? 'Après l’objectif : entretien' : 'After the goal: maintenance'}</div>
        <span className="small">{fr
          ? `${m.sessions[0]} à ${m.sessions[2]} séances/sem., ~${m.setsPerMuscle} séries par muscle (environ un tiers de la progression), mêmes charges. ${m.skillSessions ? '1 séance compétence par semaine. ' : ''}Calories au maintien, ~${m.kcal} kcal.`
          : `${m.sessions[0]}–${m.sessions[2]} sessions/wk, ~${m.setsPerMuscle} sets per muscle (about a third of progression), same loads. ${m.skillSessions ? '1 skill session per week. ' : ''}Maintenance calories, ~${m.kcal} kcal.`}</span>
      </section>

      <button className="btn btn-primary" onClick={async () => {
        const c: PlanChoice = { rhythm: r.tier, pace: tl.pace, at: initial?.at ?? new Date().toISOString(), mode: initial?.mode ?? 'progression' }
        await setKV('plan', c); onConfirm(c)
      }}>{initial ? (fr ? 'Enregistrer' : 'Save') : (fr ? 'Valider mon plan' : 'Confirm my plan')}</button>
      <button className="btn btn-ghost" onClick={onAnswers}>{fr ? 'Voir mes réponses' : 'See my answers'}</button>
      <p className="disclaimer">{fr ? 'Estimations à but de coaching, pas un avis médical.' : 'Coaching estimates, not medical advice.'}</p>
    </main>
  )
}

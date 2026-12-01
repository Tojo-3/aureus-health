// Écrans d'entraînement : Aujourd'hui, Programme, Séance, Exercice.
import { useEffect, useState } from 'react'
import { VIDEOS } from 'virtual:aureus-media'
import { db } from '../lib/db'
import { dayKey } from '../lib/tracking'
import { useI18n } from '../lib/i18n'
import { EX_BY_ID } from '../engine/exercises'
import { today, type Program, type Prescription, type Session, type Routine } from '../engine/program'
import { BLOCK, DAY_LONG, DAY_SHORT, EQUIP, MUSCLE, fmtPresc } from '../lib/format'
import Icon from '../components/Icon'
import logo from '../logo.png'

// Vidéos VitalAnimations (personnage en couleur) : pas d'inversion. Les MoveKit sont inversées pour un fond sombre.
export const NO_INVERT = new Set(["battle-rope", "db-rdl", "db-standing-press", "front-squat", "hip-abduction", "kb-swing", "machine-lateral-raise", "rear-delt-cable-fly", "step-up", "stepmill"])
const vcls = (id: string) => (NO_INVERT.has(id) ? 'raw' : 'inv')

export type Tab = 'home' | 'program' | 'nutrition' | 'progress' | 'profile'

export function BottomNav({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const items: [Tab, 'home' | 'list' | 'food' | 'chart' | 'user', string][] = [['home', 'home', fr ? 'Aujourd’hui' : 'Today'], ['program', 'list', fr ? 'Programme' : 'Program'],
    ['nutrition', 'food', fr ? 'Nutrition' : 'Nutrition'], ['progress', 'chart', fr ? 'Suivi' : 'Progress'], ['profile', 'user', fr ? 'Profil' : 'Profile']]
  return (
    <nav className="bottom-nav">
      {items.map(([t, ic, label]) => (
        <button key={t} className={t === tab ? 'on' : ''} onClick={() => go(t)}><Icon name={ic} size={20} /><span>{label}</span></button>
      ))}
    </nav>
  )
}

export function Media({ id }: { id: string }) {
  return (
    <div className="media">
      {VIDEOS.has(id) && <video className={vcls(id)} src={`${import.meta.env.BASE_URL}media/exercises/${id}.mp4`} autoPlay loop muted playsInline preload="metadata" />}
    </div>
  )
}

function Row({ x, deload, onOpen }: { x: Prescription; deload: boolean; onOpen: () => void }) {
  const { lang } = useI18n()
  const e = EX_BY_ID[x.exId]
  const f = fmtPresc(x, lang, deload)
  return (
    <button className="ex-row" onClick={onOpen}>
      <div className="ex-thumb">{VIDEOS.has(e.id) && <video className={vcls(e.id)} src={`${import.meta.env.BASE_URL}media/exercises/${e.id}.mp4#t=1`} muted playsInline preload="metadata" />}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="ex-name">{e.name[lang]}</div>
        <div className="small muted">{[f.dose, f.rest].filter(Boolean).join(' · ')}</div>
      </div>
      <Icon name="chevron" size={16} />
    </button>
  )
}

export function Home({ program, start, onSession, onRoutine, onSettings }: {
  program: Program; start: string; onSession: (id: string) => void; onRoutine: (id: string) => void; onSettings: () => void
}) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const t = today(program, start)
  const s = t.session
  const [doneIds, setDoneIds] = useState<string[]>([])
  useEffect(() => { db.sessions.where('date').equals(dayKey()).toArray().then((g) => setDoneIds(g.map((x) => x.programId))) }, [])
  const done = !!s && doneIds.includes(s.id)
  return (
    <main className="app with-nav">
      <div className="row">
        <img src={logo} alt="" width={28} height={28} style={{ borderRadius: 6 }} />
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.14em' }}>AUREUS HEALTH</span>
        <span className="spacer" />
        <button className="icon-btn" aria-label="settings" onClick={onSettings}><Icon name="gear" /></button>
      </div>

      <div className="stack" style={{ gap: 6 }}>
        <div className="eyebrow">{DAY_LONG[lang][t.dow]} · {program.mode === 'maintenance' ? (fr ? 'Entretien' : 'Maintenance') : `${fr ? 'Semaine' : 'Week'} ${t.week}`}</div>
        {program.mode === 'progression' && <>
          <div className="row small"><span>{fr ? 'Bloc' : 'Block'} · {fr ? 'semaine' : 'week'} {t.blockWeek}/{program.blockWeeks}</span><span className="spacer" />{t.deload && <span className="tag">{fr ? 'DELOAD : séries −40 %' : 'DELOAD: sets −40%'}</span>}</div>
          <div className="progress" style={{ gridTemplateColumns: `repeat(${program.blockWeeks}, 1fr)` }}>{Array.from({ length: program.blockWeeks }, (_, i) => <span key={i} className={i < t.blockWeek ? 'on' : ''} />)}</div>
        </>}
      </div>

      {s ? (
        <button className="card today" onClick={() => onSession(s.id)}>
          <div className="eyebrow">{fr ? 'Séance du jour' : 'Today’s session'}</div>
          <div className="display" style={{ fontSize: 34 }}>{s.title[lang]}</div>
          <div className="small muted">~{s.estMin} min · {s.items.filter((x) => x.block !== 'warmup').length} {fr ? 'exercices' : 'exercises'}</div>
          <div className="row" style={{ color: 'var(--accent)', fontWeight: 600, fontSize: 14 }}>{done ? <><Icon name="check" size={16} /> {fr ? 'Séance faite, bravo' : 'Session done, nice'}</> : <>{fr ? 'Voir la séance' : 'Open session'} <Icon name="arrow" size={16} /></>}</div>
        </button>
      ) : (
        <div className="card today">
          <div className="eyebrow">{fr ? 'Aujourd’hui' : 'Today'}</div>
          <div className="display" style={{ fontSize: 34 }}>{fr ? 'Repos' : 'Rest day'}</div>
          <div className="small muted">{fr ? 'Le muscle se construit pendant la récupération. Marche, routines du quotidien et sommeil.' : 'Muscle is built during recovery. Walk, daily routines and sleep.'}</div>
        </div>
      )}

      <div className="week-strip">
        {program.schedule.map((id, d) => {
          const ses = program.sessions.find((x) => x.id === id)
          return (
            <button key={d} className={`day ${d === t.dow ? 'now' : ''} ${ses ? (ses.kind === 'cardio' ? 'cardio' : 'train') : ''}`} disabled={!ses} onClick={() => ses && onSession(ses.id)}>
              <span>{DAY_SHORT[lang][d]}</span><i />
            </button>
          )
        })}
      </div>

      {program.routines.length > 0 && <section className="stack">
        <div className="eyebrow">{fr ? 'Routines du quotidien' : 'Daily routines'}</div>
        {program.routines.map((r) => (
          <button key={r.id} className="card routine" onClick={() => onRoutine(r.id)}>
            <div style={{ flex: 1 }}><b>{r.title[lang]}</b><div className="small muted">{r.when[lang]}</div></div>
            <span className="small muted">{r.minutes} min</span><Icon name="chevron" size={16} />
          </button>
        ))}
      </section>}
    </main>
  )
}

export function ProgramView({ program, start, onSession, onRoutine, onMode, onChange }: {
  program: Program; start: string; onSession: (id: string) => void; onRoutine: (id: string) => void; onMode: (m: Program['mode']) => void; onChange: () => void
}) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const t = today(program, start)
  return (
    <main className="app with-nav">
      <h1 className="display" style={{ fontSize: 34 }}>{fr ? 'Programme' : 'Program'}</h1>
      <div className="seg">
        <button aria-pressed={program.mode === 'progression'} onClick={() => onMode('progression')}>{fr ? 'Progression' : 'Progression'}</button>
        <button aria-pressed={program.mode === 'maintenance'} onClick={() => onMode('maintenance')}>{fr ? 'Entretien' : 'Maintenance'}</button>
      </div>
      <div className="small muted">{program.split[lang]}{program.mode === 'progression' ? ` · ${fr ? 'blocs de' : 'blocks of'} ${program.blockWeeks} ${fr ? 'semaines' : 'weeks'}` : ''}</div>

      <section className="stack" style={{ gap: 8 }}>
        {program.schedule.map((id, d) => {
          const s = program.sessions.find((x) => x.id === id)
          return (
            <button key={d} className={`card day-row ${d === t.dow ? 'now' : ''}`} disabled={!s} onClick={() => s && onSession(s.id)}>
              <span className="eyebrow" style={{ width: 74 }}>{DAY_LONG[lang][d]}</span>
              <span style={{ flex: 1, textAlign: 'left' }}>{s ? <b>{s.title[lang]}</b> : <span className="muted">{fr ? 'Repos' : 'Rest'}</span>}</span>
              {s && <span className="small muted">~{s.estMin} min</span>}
              {s && <Icon name="chevron" size={16} />}
            </button>
          )
        })}
      </section>

      <section className="stack">
        <div className="eyebrow">{fr ? 'Comment ça progresse' : 'How it progresses'}</div>
        {program.rules.map((r, i) => <div key={i} className="card small" style={{ lineHeight: 1.45 }}>{r[lang]}</div>)}
      </section>

      {program.routines.length > 0 && <section className="stack">
        <div className="eyebrow">{fr ? 'Routines du quotidien' : 'Daily routines'}</div>
        {program.routines.map((r) => (
          <button key={r.id} className="card routine" onClick={() => onRoutine(r.id)}>
            <div style={{ flex: 1 }}><b>{r.title[lang]}</b><div className="small muted">{r.when[lang]}</div></div><Icon name="chevron" size={16} />
          </button>
        ))}
      </section>}

      <button className="btn btn-ghost" onClick={onChange}>{fr ? 'Changer de rythme ou de délai' : 'Change pace or timeline'}</button>
    </main>
  )
}

export function SessionView({ session, routine, deload, onBack, onExercise, onStart }: {
  session?: Session; routine?: Routine; deload: boolean; onBack: () => void; onExercise: (x: Prescription) => void; onStart?: () => void
}) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const items = session?.items ?? routine?.items ?? []
  const title = session?.title ?? routine?.title
  const blocks = (['warmup', 'skill', 'main', 'finisher', 'mobility'] as const).filter((b) => items.some((x) => x.block === b))
  return (
    <main className="app">
      <div className="row">
        <button className="icon-btn" aria-label="back" onClick={onBack}><Icon name="back" /></button>
        <span className="spacer" />
      </div>
      <div className="stack" style={{ gap: 4 }}>
        <h1 className="display" style={{ fontSize: 38 }}>{title?.[lang]}</h1>
        <div className="small muted">{session ? `~${session.estMin} min` : routine?.when[lang]}</div>
      </div>
      {deload && session?.kind === 'strength' && <div className="card small" style={{ borderColor: 'var(--accent)' }}>{fr ? 'Semaine de deload : séries réduites de 40 %, mêmes charges. Le corps assimile le travail du bloc.' : 'Deload week: sets cut by 40%, same loads. Your body absorbs the block’s work.'}</div>}
      {routine ? (
        <section className="stack" style={{ gap: 8 }}>{items.map((x, i) => <Row key={i} x={x} deload={false} onOpen={() => onExercise(x)} />)}</section>
      ) : blocks.map((b) => (
        <section key={b} className="stack" style={{ gap: 8 }}>
          <div className="eyebrow">{BLOCK[b][lang]}</div>
          {items.filter((x) => x.block === b).map((x, i) => <Row key={i} x={x} deload={deload} onOpen={() => onExercise(x)} />)}
        </section>
      ))}
      {session && onStart && <button className="btn btn-primary sticky-cta" onClick={onStart}>{fr ? 'Commencer la séance' : 'Start session'} <Icon name="arrow" size={16} /></button>}
    </main>
  )
}

const PROGRESS: Record<string, { fr: string; en: string }> = {
  heavy: { fr: 'Quand toutes les séries atteignent le haut de la fourchette avec la bonne technique, ajoute 2,5 kg.', en: 'When every set hits the top of the range with good form, add 2.5 kg.' },
  mod: { fr: 'Haut de la fourchette sur toutes les séries : ajoute de la charge ou passe à une variante plus dure.', en: 'Top of the range on every set: add load or move to a harder variant.' },
  iso: { fr: 'Haut de la fourchette sur toutes les séries : +1 kg ou +1 rep, descente toujours contrôlée.', en: 'Top of the range on every set: +1 kg or +1 rep, always a controlled descent.' },
  power: { fr: 'La qualité prime : chaque rep explosive. Ajoute du volume ou de la hauteur par paliers de 4 semaines.', en: 'Quality first: every rep explosive. Add volume or height in 4-week steps.' },
  hold: { fr: '+5 à 10 s par semaine, tant que la position reste parfaite.', en: '+5–10 s per week while the position stays perfect.' },
  cardio: { fr: '+5 min par semaine sur le cardio facile, en restant à une allure où tu peux parler.', en: '+5 min per week on easy cardio, at a pace where you can still talk.' },
  mob: { fr: 'Gagne de l’amplitude sans douleur, respire dans la position.', en: 'Gain range without pain, breathe into the position.' },
  skill: { fr: 'Progression par paliers de 4 semaines, uniquement si l’exécution est propre et sans douleur.', en: 'Progress in 4-week steps, only when execution is clean and pain-free.' },
}

export function ExerciseView({ x, deload, onBack }: { x: Prescription; deload: boolean; onBack: () => void }) {
  const { lang } = useI18n()
  const fr = lang === 'fr'
  const e = EX_BY_ID[x.exId]
  const f = fmtPresc(x, lang, deload)
  return (
    <main className="app">
      <div className="row">
        <button className="icon-btn" aria-label="back" onClick={onBack}><Icon name="back" /></button>
        <span className="spacer" />
      </div>
      <Media id={e.id} />
      <h1 className="display" style={{ fontSize: 32 }}>{e.name[lang]}</h1>
      <div className="stat-grid" style={{ gridTemplateColumns: f.rest ? 'repeat(2, 1fr)' : '1fr' }}>
        <div className="card stat"><div className="eyebrow">{fr ? 'Dose' : 'Dose'}</div><div className="stat-v">{f.dose}</div></div>
        {f.rest && <div className="card stat"><div className="eyebrow">{fr ? 'Repos' : 'Rest'}</div><div className="stat-v">{f.rest.split(' ').pop()}</div></div>}
      </div>
      {f.effort && <div className="small muted">{f.effort}</div>}
      <div className="chips">{e.muscles.map((m) => <span key={m} className="chip" aria-pressed="false">{MUSCLE[m][lang]}</span>)}</div>
      <div className="small muted">{e.eq.map((q) => EQUIP[q][lang]).join(' · ')}</div>
      <section className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">{fr ? 'Conseils du coach' : 'Coach tips'}</div>
        {e.cues.map((cue, i) => <div key={i} className="card small cue">{cue[lang]}</div>)}
      </section>
      <section className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">{fr ? 'Progression' : 'Progression'}</div>
        <div className="card small" style={{ lineHeight: 1.45 }}>{PROGRESS[e.kind][lang]}</div>
      </section>
    </main>
  )
}

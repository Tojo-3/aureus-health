import { useEffect, useMemo, useState } from 'react'
import Welcome from './screens/Welcome'
import Settings from './screens/Settings'
import Questionnaire from './screens/Questionnaire'
import Summary from './screens/Summary'
import Result, { type PlanChoice } from './screens/Result'
import { BottomNav, ExerciseView, Home, ProgramView, SessionView, type Tab } from './screens/Training'
import Workout from './screens/Workout'
import Nutrition from './screens/Nutrition'
import Progress from './screens/Progress'
import type { Metabolism } from './lib/tracking'
import { getKV, setKV, db } from './lib/db'
import type { Answers } from './engine/questions'
import { computeProfile } from './engine/profile'
import { nutrition, rhythmOptions, timelineOptions } from './engine/plan'
import { buildProgram, today, type Prescription } from './engine/program'

type Screen =
  | { k: 'welcome' } | { k: 'questionnaire' } | { k: 'settings' } | { k: 'answers' }
  | { k: 'tab'; tab: Tab } | { k: 'session'; id: string } | { k: 'workout'; id: string } | { k: 'routine'; id: string } | { k: 'exercise'; x: Prescription }

export default function App() {
  const [stack, setStack] = useState<Screen[]>([{ k: 'welcome' }])
  const [answers, setAnswers] = useState<Answers | null>(null)
  const [plan, setPlan] = useState<PlanChoice | null>(null)
  const [started, setStarted] = useState(false)
  const [ready, setReady] = useState(false)
  const [meta, setMeta] = useState<Metabolism | null>(null)
  const screen = stack[stack.length - 1]
  const push = (s: Screen) => { setStack((st) => [...st, s]); window.scrollTo(0, 0) }
  const back = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st))
  const reset = (s: Screen) => { setStack([s]); window.scrollTo(0, 0) }

  useEffect(() => {
    getKV<Metabolism>('metabolism').then((m) => setMeta(m ?? null))
    Promise.all([getKV<Answers>('completedAnswers'), getKV<PlanChoice>('plan'), getKV<Answers>('answers')]).then(([a, p, partial]) => {
      setAnswers(a ?? null); setPlan(p ?? null); setStarted(!!partial && Object.keys(partial).length > 0)
      if (a && p) reset({ k: 'tab', tab: 'home' })
      else if (a) reset({ k: 'tab', tab: 'profile' })
      setReady(true)
    })
  }, [])

  const ctx = useMemo(() => {
    if (!answers || !plan) return null
    const p = computeProfile(answers)
    const rs = rhythmOptions(p)
    const r = rs.find((x) => x.tier === plan.rhythm) ?? rs[0]
    const mode = plan.mode ?? 'progression'
    const tl = timelineOptions(p, r.tier)
    const t = tl.find((x) => x.pace === plan.pace) ?? tl[0]
    const rate = mode === 'maintenance' || t.kind === 'cycle' ? 0 : (t.kind === 'loss' ? -1 : 1) * (t.kgPerWeek ?? 0)
    return { p, r, program: buildProgram(p, r, mode), nut: nutrition(p, mode === 'maintenance' ? 2 : r.days), rate, targetKg: t.targetKg }
  }, [answers, plan])
  const program = ctx?.program ?? null
  const deload = program && plan ? today(program, plan.at).deload : false

  const restart = async () => {
    await db.kv.bulkDelete(['answers', 'qIndex', 'completedAnswers', 'plan'])
    setAnswers(null); setPlan(null); setStarted(false); reset({ k: 'questionnaire' })
  }
  const savePlan = async (c: PlanChoice) => { await setKV('plan', c); setPlan(c) }
  const goTab = (tab: Tab) => reset({ k: 'tab', tab })

  if (!ready) return null
  if (screen.k === 'settings') return <Settings onBack={back} />
  if (screen.k === 'questionnaire') return (
    <Questionnaire onExit={() => reset({ k: 'welcome' })} onDone={(a) => { setKV('completedAnswers', a); setAnswers(a); reset({ k: 'tab', tab: 'profile' }) }} />
  )
  if (screen.k === 'answers' && answers) return <Summary answers={answers} onBack={back} onRestart={restart} />
  if (screen.k === 'session' && program) {
    const s = program.sessions.find((x) => x.id === screen.id)
    return <SessionView session={s} deload={!!deload} onBack={back} onExercise={(x) => push({ k: 'exercise', x })} onStart={() => push({ k: 'workout', id: screen.id })} />
  }
  if (screen.k === 'workout' && program) {
    const s = program.sessions.find((x) => x.id === screen.id)
    if (s) return <Workout session={s} deload={!!deload} onBack={back} onExercise={(x) => push({ k: 'exercise', x })} onDone={() => reset({ k: 'tab', tab: 'home' })} />
  }
  if (screen.k === 'routine' && program) {
    const r = program.routines.find((x) => x.id === screen.id)
    return <SessionView routine={r} deload={false} onBack={back} onExercise={(x) => push({ k: 'exercise', x })} />
  }
  if (screen.k === 'exercise') return <ExerciseView x={screen.x} deload={!!deload && ['main', 'skill', 'finisher'].includes(screen.x.block)} onBack={back} />

  if (screen.k === 'tab' && answers) {
    const nav = plan ? <BottomNav tab={screen.tab} go={goTab} /> : null
    if (screen.tab === 'home' && program && plan) return <>
      <Home program={program} start={plan.at} onSession={(id) => push({ k: 'session', id })} onRoutine={(id) => push({ k: 'routine', id })} onSettings={() => push({ k: 'settings' })} />{nav}</>
    if (screen.tab === 'program' && program && plan) return <>
      <ProgramView program={program} start={plan.at} onSession={(id) => push({ k: 'session', id })} onRoutine={(id) => push({ k: 'routine', id })}
        onMode={(mode) => savePlan({ ...plan, mode })} onChange={() => goTab('profile')} />{nav}</>
    if (screen.tab === 'nutrition' && ctx && plan) return <>
      <Nutrition base={ctx.nut} start={plan.at} targetKgWk={ctx.rate} weightKg={ctx.p.weightKg} />{nav}</>
    if (screen.tab === 'progress' && ctx && plan) return <>
      <Progress targetKg={ctx.targetKg} targetKgWk={ctx.rate} weekly={ctx.program.schedule.filter(Boolean).length} mode={ctx.program.mode}
        onMaintenance={() => { savePlan({ ...plan, mode: 'maintenance' }); goTab('program') }} />{nav}</>
    return <>
      <Result answers={answers} initial={plan} metabolism={meta} onBack={() => reset({ k: 'welcome' })} onAnswers={() => push({ k: 'answers' })}
        onSettings={() => push({ k: 'settings' })} onConfirm={(c) => { savePlan(c); goTab('home') }} />{nav}</>
  }
  return <Welcome started={started || !!answers} onStart={() => (answers ? goTab('profile') : push({ k: 'questionnaire' }))} onSettings={() => push({ k: 'settings' })} />
}

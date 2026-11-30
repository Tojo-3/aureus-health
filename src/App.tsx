import { useEffect, useState } from 'react'
import Welcome from './screens/Welcome'
import Settings from './screens/Settings'
import Questionnaire from './screens/Questionnaire'
import Summary from './screens/Summary'
import Result, { type PlanChoice } from './screens/Result'
import { getKV, setKV, db } from './lib/db'
import type { Answers } from './engine/questions'

type Route = 'welcome' | 'questionnaire' | 'settings' | 'result' | 'answers'

export default function App() {
  const [route, setRoute] = useState<Route>('welcome')
  const [answers, setAnswers] = useState<Answers | null>(null)
  const [plan, setPlan] = useState<PlanChoice | null>(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    getKV<Answers>('completedAnswers').then((a) => { if (a) { setAnswers(a); setRoute('result') } })
    getKV<PlanChoice>('plan').then((p) => setPlan(p ?? null))
    getKV<Answers>('answers').then((a) => setStarted(!!a && Object.keys(a).length > 0))
  }, [])

  const restart = async () => {
    await db.kv.bulkDelete(['answers', 'qIndex', 'completedAnswers', 'plan'])
    setAnswers(null); setPlan(null); setStarted(false); setRoute('questionnaire')
  }

  if (route === 'settings') return <Settings onBack={() => setRoute(answers ? 'result' : 'welcome')} />
  if (route === 'questionnaire') return (
    <Questionnaire onExit={() => setRoute('welcome')} onDone={(a) => { setKV('completedAnswers', a); setAnswers(a); setRoute('result') }} />
  )
  if (route === 'answers' && answers) return <Summary answers={answers} onBack={() => setRoute('result')} onRestart={restart} />
  if (route === 'result' && answers) return (
    <Result answers={answers} initial={plan} onBack={() => setRoute('welcome')} onAnswers={() => setRoute('answers')}
      onSettings={() => setRoute('settings')} onConfirm={(c) => { setPlan(c); alertDone() }} />
  )
  return <Welcome started={started || !!answers} onStart={() => setRoute(answers ? 'result' : 'questionnaire')} onSettings={() => setRoute('settings')} />
}

// Le générateur de séances arrive à l'étape suivante : pour l'instant, simple confirmation.
function alertDone() {
  const el = document.createElement('div')
  el.className = 'toast'
  el.textContent = localStorage.getItem('aureus.lang') === 'en' ? 'Plan saved. Sessions come in the next update.' : 'Plan enregistré. Les séances arrivent dans la prochaine mise à jour.'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3500)
}

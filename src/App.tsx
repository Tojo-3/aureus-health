import { useEffect, useState } from 'react'
import Welcome from './screens/Welcome'
import Settings from './screens/Settings'
import Questionnaire from './screens/Questionnaire'
import Summary from './screens/Summary'
import { getKV, setKV, db } from './lib/db'
import type { Answers } from './engine/questions'

type Route = 'welcome' | 'questionnaire' | 'settings' | 'summary'

export default function App() {
  const [route, setRoute] = useState<Route>('welcome')
  const [answers, setAnswers] = useState<Answers | null>(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    getKV<Answers>('completedAnswers').then((a) => { if (a) { setAnswers(a); setRoute('summary') } })
    getKV<Answers>('answers').then((a) => setStarted(!!a && Object.keys(a).length > 0))
  }, [])

  if (route === 'settings') return <Settings onBack={() => setRoute(answers ? 'summary' : 'welcome')} />
  if (route === 'questionnaire') return (
    <Questionnaire onExit={() => setRoute('welcome')} onDone={(a) => { setKV('completedAnswers', a); setAnswers(a); setRoute('summary') }} />
  )
  if (route === 'summary' && answers) return (
    <Summary answers={answers} onBack={() => setRoute('welcome')} onRestart={async () => {
      await db.kv.bulkDelete(['answers', 'qIndex', 'completedAnswers']); setAnswers(null); setStarted(false); setRoute('questionnaire')
    }} />
  )
  return <Welcome started={started} onStart={() => setRoute('questionnaire')} onSettings={() => setRoute('settings')} />
}

import { useState } from 'react'
import Welcome from './screens/Welcome'
import Settings from './screens/Settings'
import Placeholder from './screens/Placeholder'

export type Route = 'welcome' | 'questionnaire' | 'settings'

export default function App() {
  const [route, setRoute] = useState<Route>('welcome')
  if (route === 'settings') return <Settings onBack={() => setRoute('welcome')} />
  if (route === 'questionnaire') return <Placeholder onBack={() => setRoute('welcome')} />
  return <Welcome onStart={() => setRoute('questionnaire')} onSettings={() => setRoute('settings')} />
}

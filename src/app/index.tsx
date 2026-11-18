import { Redirect } from 'expo-router'
import { useSessionStatus } from '../features/auth/model/session'
import { session } from '../features/auth/model/session'
import { StartScreen } from '../screens/StartScreen'

export default function Index() {
  const status = useSessionStatus()
  if (status === 'loading') return <StartScreen />
  if (status === 'authenticated') return <Redirect href={session.needsWelcome() ? '/welcome' : '/(tabs)'} />
  return <Redirect href="/login" />
}

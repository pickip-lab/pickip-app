import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { session, useSessionStatus } from '../features/auth/model/session'
import { color } from '../shared/ui/theme'

export default function RootLayout() {
  const status = useSessionStatus()
  useEffect(() => { void session.restore() }, [])
  return (
    <SafeAreaProvider>
      <StatusBar style={status === 'authenticated' ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.white } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="platform/callback" />
        <Stack.Protected guard={status === 'authenticated'}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="connections/[id]" />
          <Stack.Screen name="rules/editor" />
          <Stack.Screen name="messages/[id]" />
          <Stack.Screen name="messages/[id]/categories" />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  )
}

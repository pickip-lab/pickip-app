import { useLocalSearchParams, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { useSessionStatus } from '../../features/auth/model/session'
import { Loading, Page } from '../../shared/ui/Kit'

export default function PlatformCallback() {
  const { error } = useLocalSearchParams<{ error?: string }>()
  const router = useRouter()
  const status = useSessionStatus()
  useEffect(() => {
    if (status === 'loading') return
    if (status === 'authenticated') router.replace({ pathname: '/(tabs)/connections', params: error ? { connectionError: '1' } : {} })
    else router.replace('/login')
  }, [error, router, status])
  return <Page scroll={false}><StatusBar style="dark" /><Loading label="연결 상태를 확인하고 있어요" /></Page>
}

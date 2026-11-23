import { useLocalSearchParams, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { completeKakaoLogin, AUTH_CALLBACK } from '../../features/auth/model/oauth'
import { session } from '../../features/auth/model/session'
import { errorMessage } from '../../shared/api/ApiError'
import { ErrorState, Loading, Page } from '../../shared/ui/Kit'

export default function AuthCallback() {
  const params = useLocalSearchParams<{ code?: string; error?: string }>()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const query = new URLSearchParams()
    if (params.code) query.set('code', params.code)
    if (params.error) query.set('error', params.error)
    void completeKakaoLogin(`${AUTH_CALLBACK}?${query}`).then(() => {
      router.replace(session.needsWelcome() ? '/welcome' : '/(tabs)')
    }).catch((cause: unknown) => setError(errorMessage(cause)))
  }, [params.code, params.error, router])
  return <Page scroll={false}><StatusBar style="dark" />{error ? <ErrorState message={error} retry={() => router.replace('/login')} /> : <Loading label="로그인을 마무리하고 있어요" />}</Page>
}

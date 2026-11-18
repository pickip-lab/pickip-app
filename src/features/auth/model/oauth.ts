import * as SecureStore from 'expo-secure-store'
import * as WebBrowser from 'expo-web-browser'
import { apiUrl } from '../../../shared/api/config'
import { createPkce } from './pkce'
import { session } from './session'

export const AUTH_CALLBACK = 'pickip://auth/callback'
const VERIFIER_KEY = 'pickip.oauth.verifier'
let exchangePromise: Promise<void> | null = null

export async function beginKakaoLogin() {
  const { verifier, challenge } = await createPkce()
  await SecureStore.setItemAsync(VERIFIER_KEY, JSON.stringify({ verifier, createdAt: Date.now() }))
  const query = new URLSearchParams({ appRedirectUri: AUTH_CALLBACK, codeChallenge: challenge })
  const result = await WebBrowser.openAuthSessionAsync(apiUrl(`/auth/oauth/kakao/authorize?${query}`), AUTH_CALLBACK)
  if (result.type === 'success') await completeKakaoLogin(result.url)
}

export function completeKakaoLogin(url: string): Promise<void> {
  if (exchangePromise) return exchangePromise
  exchangePromise = (async () => {
    const callback = new URL(url)
    if (callback.protocol !== 'pickip:' || callback.hostname !== 'auth' || callback.pathname !== '/callback') throw new Error('로그인 복귀 주소가 올바르지 않습니다.')
    const error = callback.searchParams.get('error')
    if (error) throw new Error('카카오 로그인이 취소되었거나 실패했습니다.')
    const code = callback.searchParams.get('code')
    if (!code) throw new Error('로그인 코드가 없습니다.')
    const raw = await SecureStore.getItemAsync(VERIFIER_KEY)
    if (!raw) {
      if (session.getSnapshot() === 'authenticated') return
      throw new Error('로그인 요청이 만료되었습니다. 다시 시도해 주세요.')
    }
    const { verifier, createdAt } = JSON.parse(raw) as { verifier: string; createdAt: number }
    await SecureStore.deleteItemAsync(VERIFIER_KEY)
    if (!verifier || Date.now() - createdAt > 10 * 60_000) throw new Error('로그인 요청이 만료되었습니다. 다시 시도해 주세요.')
    await session.exchange(code, verifier)
  })().finally(() => { exchangePromise = null })
  return exchangePromise
}

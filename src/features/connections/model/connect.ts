import * as WebBrowser from 'expo-web-browser'
import { beginConnection, type Provider } from '../api/connections'

const CALLBACK = 'pickip://platform/callback'

export async function connectProvider(provider: Provider): Promise<boolean> {
  const { authorizationUrl } = await beginConnection(provider)
  const result = await WebBrowser.openAuthSessionAsync(authorizationUrl, CALLBACK)
  if (result.type !== 'success') return false
  const callback = new URL(result.url)
  if (callback.protocol !== 'pickip:' || callback.hostname !== 'platform' || callback.pathname !== '/callback') throw new Error('플랫폼 연결 복귀 주소가 올바르지 않습니다.')
  if (callback.searchParams.has('error')) throw new Error('플랫폼 연결이 취소되었거나 실패했습니다.')
  return true
}

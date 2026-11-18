import * as Crypto from 'expo-crypto'
import * as SecureStore from 'expo-secure-store'
import { useSyncExternalStore } from 'react'
import { apiUrl } from '../../../shared/api/config'
import { ApiError, errorFromResponse } from '../../../shared/api/ApiError'

const REFRESH_KEY = 'pickip.refreshToken'
const DEVICE_KEY = 'pickip.deviceId'
const ONBOARDING_KEY = 'pickip.onboardingSeen'
type Status = 'loading' | 'authenticated' | 'anonymous' | 'error'
type TokenResponse = { accessToken: string; refreshToken: string; accessTokenExpiresAt: string }

class MobileSession {
  private accessToken: string | null = null
  private expiresAt = 0
  private status: Status = 'loading'
  private listeners = new Set<() => void>()
  private refreshPromise: Promise<string | null> | null = null
  private generation = 0
  private welcomePending = false

  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener) } }
  getSnapshot = () => this.status
  needsWelcome = () => this.welcomePending
  markWelcomeSeen = async () => { await SecureStore.setItemAsync(ONBOARDING_KEY, 'true'); this.welcomePending = false }
  private setStatus(next: Status) {
    if (next === this.status) return
    this.status = next
    this.listeners.forEach((listener) => listener())
  }

  async restore() {
    try { await this.refresh() } catch { this.setStatus('error') }
  }

  async deviceId(): Promise<string> {
    let id = await SecureStore.getItemAsync(DEVICE_KEY)
    if (!id) {
      id = Crypto.randomUUID()
      await SecureStore.setItemAsync(DEVICE_KEY, id)
    }
    return id
  }

  private async accept(body: TokenResponse) {
    if (!body.accessToken || !body.refreshToken) throw new Error('인증 응답이 올바르지 않습니다.')
    await SecureStore.setItemAsync(REFRESH_KEY, body.refreshToken)
    this.accessToken = body.accessToken
    this.expiresAt = Date.parse(body.accessTokenExpiresAt) || Date.now() + 60_000
    this.setStatus('authenticated')
  }

  async exchange(code: string, verifier: string) {
    const response = await fetch(apiUrl('/auth/oauth/exchange'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, codeVerifier: verifier, deviceId: await this.deviceId() }),
    })
    if (!response.ok) throw await errorFromResponse(response)
    const body: TokenResponse = await response.json()
    this.generation += 1
    this.welcomePending = !(await SecureStore.getItemAsync(ONBOARDING_KEY))
    await this.accept(body)
  }

  async token(): Promise<string> {
    if (this.accessToken && Date.now() < this.expiresAt - 30_000) return this.accessToken
    const refreshed = await this.refresh()
    if (!refreshed) throw new ApiError(401, 'UNAUTHENTICATED', '다시 로그인해 주세요.')
    return refreshed
  }

  refresh(): Promise<string | null> {
    if (this.refreshPromise) return this.refreshPromise
    const generation = this.generation
    this.refreshPromise = (async () => {
      const saved = await SecureStore.getItemAsync(REFRESH_KEY)
      if (!saved) { this.accessToken = null; this.setStatus('anonymous'); return null }
      const response = await fetch(apiUrl('/auth/refresh'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: saved }),
      })
      if (generation !== this.generation) return null
      if (response.status === 401) {
        await SecureStore.deleteItemAsync(REFRESH_KEY)
        this.accessToken = null
        this.setStatus('anonymous')
        return null
      }
      if (!response.ok) throw await errorFromResponse(response)
      await this.accept(await response.json())
      return this.accessToken
    })().finally(() => { this.refreshPromise = null })
    return this.refreshPromise
  }

  async logout() {
    const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY)
    this.generation += 1
    this.accessToken = null
    this.expiresAt = 0
    await SecureStore.deleteItemAsync(REFRESH_KEY)
    this.setStatus('anonymous')
    if (refreshToken) {
      try {
        await fetch(apiUrl('/auth/logout'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }) })
      } catch { /* local logout is already complete */ }
    }
  }

  async clearUnauthorized() {
    this.generation += 1
    this.accessToken = null
    await SecureStore.deleteItemAsync(REFRESH_KEY)
    this.setStatus('anonymous')
  }
}

export const session = new MobileSession()
export function useSessionStatus() { return useSyncExternalStore(session.subscribe, session.getSnapshot) }

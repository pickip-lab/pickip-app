import { session } from '../../features/auth/model/session'
import { apiUrl } from './config'
import { errorFromResponse } from './ApiError'

export function jsonBody(value: unknown): Pick<RequestInit, 'body' | 'headers'> {
  return { body: JSON.stringify(value), headers: { 'Content-Type': 'application/json' } }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const request = async (token: string) => fetch(apiUrl(path), {
    ...init,
    headers: { Accept: 'application/json', ...init.headers, Authorization: `Bearer ${token}` },
  })
  let response = await request(await session.token())
  if (response.status === 401) {
    const token = await session.refresh()
    if (token) response = await request(token)
  }
  if (!response.ok) {
    if (response.status === 401) await session.clearUnauthorized()
    throw await errorFromResponse(response)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

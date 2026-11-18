import * as SecureStore from 'expo-secure-store'
import { beforeEach, expect, jest, test } from '@jest/globals'
import { session } from './session'

jest.mock('expo-secure-store', () => {
  const mockJest = require('@jest/globals').jest
  const store = new Map<string, string>()
  return {
    getItemAsync: mockJest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: mockJest.fn(async (key: string, value: string) => { store.set(key, value) }),
    deleteItemAsync: mockJest.fn(async (key: string) => { store.delete(key) }),
  }
})
jest.mock('expo-crypto', () => ({ randomUUID: require('@jest/globals').jest.fn(() => 'test-device-id') }))

const tokens = (accessToken: string, refreshToken: string) => ({
  accessToken, refreshToken, accessTokenExpiresAt: new Date(Date.now() + 900_000).toISOString(),
})
const response = (status: number, body: unknown) => ({ status, ok: status >= 200 && status < 300, json: async () => body }) as Response
const storage = SecureStore as jest.Mocked<typeof SecureStore>

beforeEach(async () => {
  await session.clearUnauthorized()
  jest.clearAllMocks()
})

test('교환 후 Refresh Token만 보안 저장소에 넣고 Access Token은 재사용한다', async () => {
  globalThis.fetch = jest.fn(async () => response(200, tokens('access-1', 'refresh-1')))
  await session.exchange('one-time-code', 'verifier')
  expect(await session.token()).toBe('access-1')
  expect(storage.setItemAsync).toHaveBeenCalledWith('pickip.refreshToken', 'refresh-1')
  expect(storage.setItemAsync).not.toHaveBeenCalledWith('pickip.accessToken', expect.anything())
  expect(globalThis.fetch).toHaveBeenCalledTimes(1)
})

test('동시 갱신은 하나의 요청으로 묶고 Refresh Token을 회전한다', async () => {
  await storage.setItemAsync('pickip.refreshToken', 'refresh-old')
  let complete!: (value: Response) => void
  globalThis.fetch = jest.fn(() => new Promise<Response>((resolve) => { complete = resolve }))
  const first = session.refresh()
  const second = session.refresh()
  expect(first).toBe(second)
  await Promise.resolve()
  complete(response(200, tokens('access-new', 'refresh-new')))
  expect(await first).toBe('access-new')
  expect(storage.setItemAsync).toHaveBeenCalledWith('pickip.refreshToken', 'refresh-new')
  expect(globalThis.fetch).toHaveBeenCalledTimes(1)
})

test('401은 저장된 토큰을 지우지만 일시적인 네트워크 오류는 유지한다', async () => {
  await storage.setItemAsync('pickip.refreshToken', 'refresh-old')
  globalThis.fetch = jest.fn(async () => { throw new Error('offline') })
  await expect(session.refresh()).rejects.toThrow('offline')
  expect(await storage.getItemAsync('pickip.refreshToken')).toBe('refresh-old')
  globalThis.fetch = jest.fn(async () => response(401, { code: 'INVALID_REFRESH_TOKEN' }))
  expect(await session.refresh()).toBeNull()
  expect(await storage.getItemAsync('pickip.refreshToken')).toBeNull()
  expect(session.getSnapshot()).toBe('anonymous')
})

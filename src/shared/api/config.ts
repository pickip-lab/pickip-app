const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/$/, '')

export function apiUrl(path: string): string {
  if (!configured) throw new Error('API 주소가 없습니다. EXPO_PUBLIC_API_BASE_URL을 설정해 주세요.')
  if (!/^https?:\/\//.test(configured)) throw new Error('API 주소는 http 또는 https로 시작해야 합니다.')
  return `${configured}/api/v1${path}`
}

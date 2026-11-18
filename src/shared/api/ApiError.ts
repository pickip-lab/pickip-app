export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function errorFromResponse(response: Response): Promise<ApiError> {
  let body: { code?: string; message?: string } = {}
  try { body = await response.json() } catch { /* non-JSON response */ }
  return new ApiError(response.status, body.code ?? 'REQUEST_FAILED', body.message ?? '요청을 처리하지 못했습니다.')
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.'
}

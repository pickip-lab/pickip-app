import * as Crypto from 'expo-crypto'

function base64Url(bytes: Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  let result = ''
  for (let index = 0; index < bytes.length; index += 3) {
    const a = bytes[index] ?? 0
    const b = bytes[index + 1] ?? 0
    const c = bytes[index + 2] ?? 0
    result += alphabet[a >> 2]
    result += alphabet[((a & 3) << 4) | (b >> 4)]
    if (index + 1 < bytes.length) result += alphabet[((b & 15) << 2) | (c >> 6)]
    if (index + 2 < bytes.length) result += alphabet[c & 63]
  }
  return result
}

export async function createPkce(): Promise<{ verifier: string; challenge: string }> {
  const verifier = base64Url(Crypto.getRandomBytes(32))
  const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier)
  const bytes = new Uint8Array(hash.match(/.{2}/g)!.map((pair) => Number.parseInt(pair, 16)))
  return { verifier, challenge: base64Url(bytes) }
}

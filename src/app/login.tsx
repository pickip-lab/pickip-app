import { useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { beginKakaoLogin } from '../features/auth/model/oauth'
import { session, useSessionStatus } from '../features/auth/model/session'
import { errorMessage } from '../shared/api/ApiError'
import { color } from '../shared/ui/theme'

const icon = require('../shared/assets/pickip-icon.png')
export default function Login() {
  const router = useRouter()
  const status = useSessionStatus()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function login() {
    setBusy(true); setError(null)
    try {
      await beginKakaoLogin()
      if (session.getSnapshot() === 'authenticated') {
        router.replace(session.needsWelcome() ? '/welcome' : '/(tabs)')
      }
    } catch (cause) { setError(errorMessage(cause)) } finally { setBusy(false) }
  }
  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.scroll}>
    <View style={styles.hero}><Image source={icon} style={styles.icon} /><Text style={styles.brand}>PICKIP</Text><Text style={styles.tagline}>Pick it, Keep it.</Text><Text style={styles.copy}>놓치고 싶지 않은 메시지,{'\n'}골라 두고 오래 간직하세요.</Text></View>
    <View style={styles.actions}>
      {status === 'error' ? <Pressable onPress={() => void session.restore()} style={styles.retry}><Text style={styles.retryText}>연결 다시 시도</Text></Pressable> : null}
      <Pressable onPress={() => void login()} disabled={busy} style={[styles.kakao, busy && { opacity: 0.6 }]} accessibilityRole="button" accessibilityLabel="카카오로 시작하기">
        {busy ? <ActivityIndicator color={color.ink} /> : <Text style={styles.kakaoText}>●  카카오로 시작하기</Text>}
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Text style={styles.note}>처음 이용하면 카카오 로그인 후 계정이 자동으로 만들어집니다.</Text>
    </View>
  </ScrollView></SafeAreaView>
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.black }, scroll: { flexGrow: 1, justifyContent: 'space-between', paddingHorizontal: 28 },
  hero: { alignItems: 'center', paddingTop: 120 }, icon: { width: 92, height: 92, borderRadius: 24 },
  brand: { color: color.white, fontSize: 45, fontWeight: '800', letterSpacing: -2, marginTop: 22 }, tagline: { color: color.lavender, fontSize: 14, fontWeight: '600', marginTop: 5 },
  copy: { color: '#CCC9D5', fontSize: 19, textAlign: 'center', lineHeight: 29, marginTop: 54 }, actions: { paddingBottom: 32 },
  kakao: { minHeight: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: color.kakao }, kakaoText: { color: '#191919', fontSize: 16, fontWeight: '700' },
  note: { color: '#888492', textAlign: 'center', fontSize: 12, lineHeight: 19, marginTop: 18 }, error: { color: '#FFB0B8', textAlign: 'center', marginTop: 14 },
  retry: { alignItems: 'center', marginBottom: 15 }, retryText: { color: color.lavender, fontSize: 14 },
})

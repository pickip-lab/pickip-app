import { router } from 'expo-router'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import { session } from '../../features/auth/model/session'
import { apiRequest } from '../../shared/api/client'
import { errorMessage } from '../../shared/api/ApiError'
import { useFocusData } from '../../shared/model/useFocusData'
import { Card, ErrorState, Header, Heading, Loading, Page } from '../../shared/ui/Kit'
import { color } from '../../shared/ui/theme'

type User = { id: number; email: string | null; displayName: string; profileImageUrl: string | null }
const me = () => apiRequest<User>('/auth/me')
export default function Profile() {
  const { data, loading, error, reload } = useFocusData(me)
  function confirmLogout() { Alert.alert('로그아웃할까요?', undefined, [{ text: '취소', style: 'cancel' }, { text: '로그아웃', style: 'destructive', onPress: () => { void session.logout().then(() => router.replace('/login')).catch((cause: unknown) => Alert.alert('로그아웃 실패', errorMessage(cause))) } }]) }
  return <Page><Header /><Heading eyebrow="MY ACCOUNT" title="내 정보" />
    {loading && !data ? <Loading /> : error ? <ErrorState message={error} retry={() => void reload()} /> : data ? <>
      <Card><View style={styles.profile}><View style={styles.avatar}><Text style={styles.avatarText}>{data.displayName?.slice(0, 1) ?? 'P'}</Text></View><View><Text style={styles.name}>{data.displayName || 'PICKIP 사용자'}님</Text><Text style={styles.sub}>카카오 계정으로 로그인</Text></View></View></Card>
      <Card><Pressable onPress={() => router.push('/(tabs)/connections')} style={styles.menu}><Text style={styles.menuText}>연결한 플랫폼</Text><Text style={styles.chevron}>›</Text></Pressable><Pressable onPress={() => router.push('/(tabs)/rules')} style={styles.menu}><Text style={styles.menuText}>수집 규칙</Text><Text style={styles.chevron}>›</Text></Pressable><Pressable onPress={confirmLogout} style={styles.menu}><Text style={styles.menuText}>로그아웃</Text><Text style={styles.chevron}>›</Text></Pressable></Card>
      <Text style={styles.note}>계정 이름과 사진은 카카오 프로필에서 가져옵니다.</Text>
    </> : null}
  </Page>
}
const styles = StyleSheet.create({ profile: { flexDirection: 'row', alignItems: 'center', gap: 15 }, avatar: { width: 54, height: 54, backgroundColor: color.lavenderPale, borderRadius: 27, justifyContent: 'center', alignItems: 'center' }, avatarText: { color: '#755DAD', fontSize: 21, fontWeight: '700' }, name: { color: color.ink, fontSize: 18, fontWeight: '700' }, sub: { color: color.muted, fontSize: 12, marginTop: 6 }, menu: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 17, borderBottomColor: color.border, borderBottomWidth: 1 }, menuText: { color: color.ink, fontSize: 15, fontWeight: '600' }, chevron: { color: color.muted, fontSize: 22 }, note: { color: color.muted, fontSize: 12, textAlign: 'center', marginTop: 20 } })

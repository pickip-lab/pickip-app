import { router } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { Brand, Button, Heading, Page } from '../shared/ui/Kit'
import { session } from '../features/auth/model/session'
import { color } from '../shared/ui/theme'

export default function Welcome() {
  async function finish() { await session.markWelcomeSeen(); router.replace('/(tabs)/connections') }
  return <Page scroll={false}>
    <View style={styles.top}><Brand /><Heading eyebrow="WELCOME TO PICKIP" title={'중요한 순간을\n모아 둘 준비가 됐어요'} description="세 단계로 시작해 보세요." /></View>
    <View style={styles.steps}>{[['01', '플랫폼 연결', 'Slack 등 대화 공간을 연결해요.'], ['02', '수집 규칙', '이모지와 분류를 정해요.'], ['03', '메시지 보관', '반응한 메시지가 보관함에 쌓여요.']].map(([number, title, copy]) => <View key={number} style={styles.step}><Text style={styles.number}>{number}</Text><View><Text style={styles.title}>{title}</Text><Text style={styles.copy}>{copy}</Text></View></View>)}</View>
    <View style={styles.bottom}><Button label="플랫폼 연결하기" onPress={() => void finish()} /></View>
  </Page>
}
const styles = StyleSheet.create({ top: { paddingTop: 28, paddingHorizontal: 24 }, steps: { flex: 1, paddingHorizontal: 28, justifyContent: 'center', gap: 32 }, step: { flexDirection: 'row', gap: 22 }, number: { color: color.lavender, fontSize: 16, fontWeight: '800' }, title: { fontSize: 18, color: color.ink, fontWeight: '700' }, copy: { color: color.muted, marginTop: 7 }, bottom: { padding: 24 } })

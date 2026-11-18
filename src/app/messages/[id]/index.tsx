import { router, useLocalSearchParams } from 'expo-router'
import { useCallback } from 'react'
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { providerNames } from '../../../features/connections/api/connections'
import { deleteMessage, getMessage, safeExternalUrl } from '../../../features/messages/api/messages'
import { errorMessage } from '../../../shared/api/ApiError'
import { useFocusData } from '../../../shared/model/useFocusData'
import { CategoryChip } from '../../../shared/ui/CategoryChip'
import { Button, ErrorState, Header, Loading, Page } from '../../../shared/ui/Kit'
import { color } from '../../../shared/ui/theme'

export default function MessageDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const messageId = Number(id)
  const load = useCallback(() => getMessage(messageId), [messageId])
  const { data, loading, error, reload } = useFocusData(load)
  function confirmDelete() {
    Alert.alert('이 메시지를 삭제할까요?', 'PICKIP 보관함에서 삭제됩니다. 원본 플랫폼의 메시지는 유지돼요.', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => { void deleteMessage(messageId).then(() => router.replace('/(tabs)')).catch((cause: unknown) => Alert.alert('삭제 실패', errorMessage(cause))) } },
    ])
  }
  const original = safeExternalUrl(data?.permalink ?? null)
  return <Page><Header back title="메시지 상세" />
    {loading && !data ? <Loading /> : error ? <ErrorState message={error} retry={() => void reload()} /> : data ? <>
      <View style={styles.content}><Text style={styles.eyebrow}>PICKED MESSAGE</Text><Text style={styles.body}>{data.messageText}</Text>
        <View style={styles.divider} /><View style={styles.sectionHeader}><Text style={styles.label}>분류</Text><Pressable onPress={() => router.push(`/messages/${messageId}/categories`)}><Text style={styles.edit}>수정 ›</Text></Pressable></View>
        <View style={styles.chips}>{data.categories.map((entry) => <CategoryChip key={entry.category} category={entry.category} />)}</View>
        <View style={styles.divider} /><Text style={styles.label}>출처와 기록</Text>
        <View style={styles.fact}><Text style={styles.key}>플랫폼</Text><Text style={styles.value}>{providerNames[data.provider]}</Text></View>
        <View style={styles.fact}><Text style={styles.key}>공간</Text><Text style={styles.value}>{data.workspaceName ?? data.workspaceId}</Text></View>
        <View style={styles.fact}><Text style={styles.key}>채널</Text><Text style={styles.value}>#{data.channelName ?? data.channelId}</Text></View>
        <View style={styles.fact}><Text style={styles.key}>작성자</Text><Text style={styles.value}>{data.authorName ?? '알 수 없음'}</Text></View>
        <View style={styles.fact}><Text style={styles.key}>작성 시각</Text><Text style={styles.value}>{new Date(data.messageCreatedAt).toLocaleString('ko-KR')}</Text></View>
        <View style={styles.fact}><Text style={styles.key}>보관 시각</Text><Text style={styles.value}>{new Date(data.capturedAt).toLocaleString('ko-KR')}</Text></View>
      </View>
      <View style={styles.actions}><Button label="원본에서 보기 ↗" disabled={!original} onPress={() => { if (original) void Linking.openURL(original).catch(() => Alert.alert('원본을 열 수 없습니다.')) }} /><Button label="메시지 삭제" danger onPress={confirmDelete} /></View>
    </> : null}
  </Page>
}
const styles = StyleSheet.create({ content: { paddingHorizontal: 26, paddingTop: 30 }, eyebrow: { color: '#8A79BF', fontSize: 11, letterSpacing: 2.2, fontWeight: '800' }, body: { color: color.ink, fontSize: 22, fontWeight: '700', lineHeight: 33, marginTop: 17 }, divider: { height: 1, backgroundColor: color.border, marginVertical: 28 }, sectionHeader: { flexDirection: 'row', justifyContent: 'space-between' }, label: { color: color.ink, fontSize: 16, fontWeight: '700', marginBottom: 14 }, edit: { color: '#8767C4', fontSize: 14, fontWeight: '700' }, chips: { flexDirection: 'row', flexWrap: 'wrap' }, fact: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, gap: 14 }, key: { color: color.muted, fontSize: 13 }, value: { color: color.ink, fontSize: 13, fontWeight: '600', textAlign: 'right', maxWidth: '65%' }, actions: { padding: 24 } })

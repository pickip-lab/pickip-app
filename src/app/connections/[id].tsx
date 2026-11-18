import { router, useLocalSearchParams } from 'expo-router'
import { useCallback } from 'react'
import { Alert, StyleSheet, Text, View } from 'react-native'
import { disconnectConnection, listConnections, providerNames } from '../../features/connections/api/connections'
import { connectProvider } from '../../features/connections/model/connect'
import { errorMessage } from '../../shared/api/ApiError'
import { useFocusData } from '../../shared/model/useFocusData'
import { Button, Card, ErrorState, Header, Heading, Loading, Page } from '../../shared/ui/Kit'
import { color } from '../../shared/ui/theme'

export default function ConnectionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const connectionId = Number(id)
  const load = useCallback(() => listConnections().then((items) => items.find((item) => item.id === connectionId) ?? null), [connectionId])
  const { data, loading, error, reload } = useFocusData(load)
  function confirmDisconnect() {
    Alert.alert('연결을 해제할까요?', '이미 저장된 메시지와 수집 규칙은 유지됩니다.', [
      { text: '취소', style: 'cancel' },
      { text: '연결 해제', style: 'destructive', onPress: () => { void disconnectConnection(connectionId).then(() => router.replace('/(tabs)/connections')).catch((cause: unknown) => Alert.alert('연결 해제 실패', errorMessage(cause))) } },
    ])
  }
  async function reconnect() {
    if (!data) return
    try { if (await connectProvider(data.provider)) await reload() }
    catch (cause) { Alert.alert('다시 연결하지 못했어요', errorMessage(cause)) }
  }
  return <Page><Header title="연결 상세" back />
    {loading && !data ? <Loading /> : error ? <ErrorState message={error} retry={() => void reload()} /> : !data ? <ErrorState message="연결을 찾을 수 없습니다." retry={() => router.back()} /> : <>
      <Heading eyebrow={data.provider} title={providerNames[data.provider]} description={data.workspaceName} />
      <Card><Text style={[styles.status, data.status === 'ERROR' && { color: color.danger }]}>{data.status === 'CONNECTED' ? '● 연결됨' : data.status === 'ERROR' ? '● 연결 오류' : '● 연결 해제됨'}</Text><Text style={styles.copy}>{data.status === 'ERROR' ? '플랫폼 권한이나 토큰에 문제가 있습니다. 플랫폼 화면에서 다시 연결해 주세요.' : '이 공간에서 반응한 메시지를 수집할 수 있습니다.'}</Text></Card>
      <Card><Text style={styles.label}>연결 정보</Text><View style={styles.fact}><Text style={styles.key}>플랫폼</Text><Text style={styles.value}>{providerNames[data.provider]}</Text></View><View style={styles.fact}><Text style={styles.key}>공간</Text><Text style={styles.value}>{data.workspaceName}</Text></View><View style={styles.fact}><Text style={styles.key}>연결 시각</Text><Text style={styles.value}>{new Date(data.connectedAt).toLocaleDateString('ko-KR')}</Text></View></Card>
      <View style={styles.actions}>{data.status === 'ERROR' ? <Button label="다시 연결하기" onPress={() => void reconnect()} /> : <Button label="수집 규칙 설정" onPress={() => router.push('/(tabs)/rules')} />}{data.status !== 'DISCONNECTED' ? <Button label="연결 해제" onPress={confirmDisconnect} danger /> : null}</View>
    </>}
  </Page>
}
const styles = StyleSheet.create({ status: { color: '#4D8E6E', fontWeight: '800', fontSize: 17 }, copy: { color: color.muted, marginTop: 12, lineHeight: 22 }, label: { color: color.ink, fontWeight: '700', marginBottom: 12 }, fact: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 }, key: { color: color.muted }, value: { color: color.ink, fontWeight: '600', maxWidth: '65%', textAlign: 'right' }, actions: { paddingHorizontal: 24 } })

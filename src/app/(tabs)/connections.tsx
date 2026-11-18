import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { listConnections, providerNames, providers, type Provider } from '../../features/connections/api/connections'
import { connectProvider } from '../../features/connections/model/connect'
import { errorMessage } from '../../shared/api/ApiError'
import { useFocusData } from '../../shared/model/useFocusData'
import { Button, Card, Empty, ErrorState, Header, Heading, Loading, Page } from '../../shared/ui/Kit'
import { color } from '../../shared/ui/theme'

export default function Connections() {
  const { connectionError } = useLocalSearchParams<{ connectionError?: string }>()
  const { data, loading, error, reload } = useFocusData(listConnections)
  const [busy, setBusy] = useState<Provider | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  async function connect(provider: Provider) {
    setBusy(provider); setActionError(null)
    try {
      if (await connectProvider(provider)) await reload()
    } catch (cause) { setActionError(errorMessage(cause)) } finally { setBusy(null) }
  }
  return <Page>
    <Header />
    <Heading eyebrow="CONNECT YOUR SPACE" title="플랫폼 연결" description={'메시지를 골라 담을 대화 공간을\n연결해 주세요.'} />
    {loading && !data ? <Loading /> : error ? <ErrorState message={error} retry={() => void reload()} /> : <>
      {providers.map((provider) => {
        const matches = data?.filter((item) => item.provider === provider && item.status !== 'DISCONNECTED') ?? []
        return <Card key={provider}><View style={styles.row}><View style={styles.icon}><Text style={styles.initial}>{provider[0]}</Text></View><View style={styles.info}><Text style={styles.name}>{providerNames[provider]}</Text><Text style={styles.sub}>{provider === 'SLACK' ? '워크스페이스 메시지를 골라 담기' : '팀의 대화를 모아 보기'}</Text></View></View>
          {matches.map((connection) => <View key={connection.id} style={styles.workspace}><Text style={styles.workspaceName}>{connection.workspaceName}</Text><Text style={[styles.status, connection.status === 'ERROR' && { color: color.danger }]}>{connection.status === 'ERROR' ? '연결 오류 · 다시 연결해 주세요' : '연결됨'}</Text><Button label="연결 상세" onPress={() => router.push(`/connections/${connection.id}`)} secondary /></View>)}
          <Button label={busy === provider ? '연결 중...' : matches.length ? '다른 공간 연결하기' : `${providerNames[provider]} 연결하기`} disabled={busy !== null} onPress={() => void connect(provider)} />
        </Card>
      })}
      {!data?.some((item) => item.status === 'CONNECTED') ? <Empty title="첫 플랫폼을 연결해 보세요" description="연결 후 수집 규칙을 설정하면 메시지가 보관함에 쌓입니다." /> : null}
      {actionError || connectionError ? <Text style={styles.error}>{actionError ?? '플랫폼 연결이 취소되었거나 실패했습니다.'}</Text> : null}
    </>}
  </Page>
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 15 }, icon: { width: 48, height: 48, borderRadius: 14, backgroundColor: color.pale, alignItems: 'center', justifyContent: 'center' }, initial: { color: color.ink, fontSize: 22, fontWeight: '800' }, info: { flex: 1 }, name: { color: color.ink, fontSize: 18, fontWeight: '700' }, sub: { color: color.muted, fontSize: 13, marginTop: 5 }, workspace: { borderTopWidth: 1, borderTopColor: color.border, marginTop: 16, paddingTop: 15 }, workspaceName: { color: color.ink, fontSize: 15, fontWeight: '700' }, status: { color: '#4D8E6E', fontSize: 13, marginTop: 7, fontWeight: '700' }, error: { color: color.danger, textAlign: 'center', margin: 24 } })

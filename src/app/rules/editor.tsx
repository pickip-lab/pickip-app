import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { listConnections, providerNames, type Provider } from '../../features/connections/api/connections'
import { categories, categoryNames, createRule, deleteRule, listRules, updateRule, type Category } from '../../features/rules/api/rules'
import { errorMessage } from '../../shared/api/ApiError'
import { useFocusData } from '../../shared/model/useFocusData'
import { Button, ErrorState, Header, Heading, Loading, Page } from '../../shared/ui/Kit'
import { color } from '../../shared/ui/theme'

export default function RuleEditor() {
  const { connectionId, ruleId } = useLocalSearchParams<{ connectionId: string; ruleId?: string }>()
  const id = Number(connectionId)
  const editingId = ruleId ? Number(ruleId) : null
  const load = useCallback(async () => {
    const [connections, rules] = await Promise.all([listConnections(), listRules(id)])
    return { connection: connections.find((item) => item.id === id), rule: rules.find((item) => item.id === editingId) }
  }, [id, editingId])
  const { data, loading, error, reload } = useFocusData(load)
  const [editedEmoji, setEmoji] = useState<string | null>(null)
  const [editedCategory, setCategory] = useState<Category | null>(null)
  const [busy, setBusy] = useState(false)
  const emoji = editedEmoji ?? data?.rule?.emoji ?? ''
  const category = editedCategory ?? data?.rule?.category ?? 'DECISION'
  async function save() {
    const input = { emoji: emoji.trim(), category }
    if (!input.emoji) { Alert.alert('이모지를 입력해 주세요'); return }
    setBusy(true)
    try { if (editingId) await updateRule(id, editingId, input); else await createRule(id, input); router.back() }
    catch (cause) { Alert.alert('규칙을 저장하지 못했어요', errorMessage(cause)) } finally { setBusy(false) }
  }
  function confirmDelete() {
    if (!editingId) return
    Alert.alert('규칙을 삭제할까요?', '이후 반응부터 수집하지 않습니다.', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => { void deleteRule(id, editingId).then(() => router.back()).catch((cause: unknown) => Alert.alert('삭제 실패', errorMessage(cause))) } },
    ])
  }
  const provider: Provider | undefined = data?.connection?.provider
  return <Page><Header back title={editingId ? '규칙 수정' : '규칙 추가'} />
    {loading && !data ? <Loading /> : error ? <ErrorState message={error} retry={() => void reload()} /> : !provider || (editingId && !data?.rule) ? <ErrorState message="규칙을 찾을 수 없습니다." retry={() => router.back()} /> : <>
      <Heading eyebrow="NEW RULE" title={editingId ? '이모지 규칙 수정' : '이모지 규칙 추가'} description={`${providerNames[provider]}에서 누를 이모지와 저장할 분류를 연결해 주세요.`} />
      <Text style={styles.label}>이모지 이름</Text><TextInput value={emoji} onChangeText={setEmoji} maxLength={120} autoCapitalize="none" autoCorrect={false} placeholder={provider === 'DISCORD' ? '✅ 또는 custom:이모지ID' : 'white_check_mark'} style={styles.input} />
      <Text style={styles.help}>{provider === 'DISCORD' ? 'Discord의 Unicode 이모지 또는 custom:이모지ID를 입력하세요.' : '플랫폼 이벤트의 이모지 이름을 콜론 없이 입력하세요.'}</Text>
      <Text style={styles.label}>저장할 분류</Text><View style={styles.categories}>{categories.map((option) => <Pressable key={option} onPress={() => setCategory(option)} style={[styles.category, category === option && styles.active]}><Text style={[styles.categoryText, category === option && styles.activeText]}>{categoryNames[option]}</Text></Pressable>)}</View>
      <View style={styles.actions}><Button label={busy ? '저장 중...' : '규칙 저장하기'} disabled={busy} onPress={() => void save()} />{editingId ? <Button label="규칙 삭제" danger onPress={confirmDelete} /> : null}</View>
    </>}
  </Page>
}
const styles = StyleSheet.create({ label: { color: color.ink, fontSize: 15, fontWeight: '700', marginHorizontal: 26, marginBottom: 10 }, input: { height: 55, borderWidth: 1, borderColor: color.border, borderRadius: 14, marginHorizontal: 24, paddingHorizontal: 15, color: color.ink, fontSize: 16 }, help: { marginHorizontal: 26, marginTop: 10, marginBottom: 30, fontSize: 12, color: color.muted }, categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginHorizontal: 24 }, category: { paddingHorizontal: 19, paddingVertical: 12, backgroundColor: color.pale, borderRadius: 13 }, active: { backgroundColor: color.lavenderPale, borderWidth: 1, borderColor: color.lavender }, categoryText: { color: color.muted }, activeText: { color: color.ink, fontWeight: '700' }, actions: { padding: 24, marginTop: 28 } })

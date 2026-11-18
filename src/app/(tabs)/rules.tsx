import { router } from 'expo-router'
import { useCallback, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import { listConnections, providerNames, type Connection } from '../../features/connections/api/connections'
import { categories, categoryNames, createRule, deleteRule, displayEmojis, listRules, presetEmoji, updateRule } from '../../features/rules/api/rules'
import { errorMessage } from '../../shared/api/ApiError'
import { useFocusData } from '../../shared/model/useFocusData'
import { Button, Card, Empty, ErrorState, Header, Heading, Loading, Page } from '../../shared/ui/Kit'
import { color } from '../../shared/ui/theme'

export default function Rules() {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const connections = useFocusData(listConnections)
  const active = (connections.data ?? []).filter((item) => item.status === 'CONNECTED')
  const selected = active.find((item) => item.id === selectedId) ?? active[0]
  return <Page><Header /><Heading eyebrow="REACTION RULES" title="수집 규칙" description={'정한 이모지를 메시지에 누르면\n해당 분류로 저장해요.'} />
    {connections.loading && !connections.data ? <Loading /> : connections.error ? <ErrorState message={connections.error} retry={() => void connections.reload()} /> : active.length === 0 ? <Empty title="먼저 플랫폼을 연결해 주세요" description="연결된 플랫폼별로 이모지와 분류를 정할 수 있어요." action={<Button label="플랫폼 연결하기" onPress={() => router.push('/(tabs)/connections')} />} /> : <>
      <Text style={styles.label}>적용할 연결</Text><View style={styles.picker}>{active.map((item: Connection) => <Pressable key={item.id} onPress={() => setSelectedId(item.id)} style={[styles.choice, selected?.id === item.id && styles.selected]}><Text style={[styles.choiceText, selected?.id === item.id && styles.selectedText]}>{providerNames[item.provider]} · {item.workspaceName}</Text></Pressable>)}</View>
      <RulesForConnection key={selected.id} connection={selected} />
    </>}
  </Page>
}

function RulesForConnection({ connection }: { connection: Connection }) {
  const [busy, setBusy] = useState(false)
  const id = connection.id
  const provider = connection.provider
  const load = useCallback(() => listRules(id), [id])
  const rules = useFocusData(load)
  async function togglePreset(category: typeof categories[number]) {
    setBusy(true)
    const emoji = presetEmoji(provider, category)
    const existing = rules.data?.find((item) => item.emoji === emoji)
    try {
      if (existing?.category === category) await deleteRule(id, existing.id)
      else if (existing) await updateRule(id, existing.id, { emoji, category })
      else await createRule(id, { emoji, category })
      await rules.reload()
    } catch (cause) { Alert.alert('규칙을 변경하지 못했어요', errorMessage(cause)) } finally { setBusy(false) }
  }
  return <>{rules.loading && !rules.data ? <Loading /> : rules.error ? <ErrorState message={rules.error} retry={() => void rules.reload()} /> : <>
        <Text style={styles.subhead}>추천 규칙</Text>
        {categories.map((category) => {
          const emoji = presetEmoji(provider, category)
          const existing = rules.data?.find((item) => item.emoji === emoji)
          const enabled = existing?.category === category
          return <Card key={category}><Pressable onPress={() => void togglePreset(category)} disabled={busy} accessibilityRole="switch" accessibilityState={{ checked: Boolean(enabled) }} style={styles.row}><Text style={styles.emoji}>{displayEmojis[category]}</Text><View style={styles.ruleInfo}><Text style={styles.ruleName}>{categoryNames[category]}</Text><Text style={styles.ruleDescription}>{existing && !enabled ? `${categoryNames[existing.category]}에 연결됨 · 누르면 변경` : `:${emoji}: 반응을 모아요`}</Text></View><View style={[styles.toggle, enabled && styles.toggleOn]}><View style={[styles.knob, enabled && styles.knobOn]} /></View></Pressable></Card>
        })}
        <View style={styles.add}><Button label="＋ 이모지 직접 추가" onPress={() => router.push({ pathname: '/rules/editor', params: { connectionId: String(id) } })} secondary /></View>
        {(rules.data ?? []).filter((item) => !categories.some((category) => presetEmoji(provider, category) === item.emoji)).map((rule) => <Card key={rule.id}><Pressable onPress={() => router.push({ pathname: '/rules/editor', params: { connectionId: String(id), ruleId: String(rule.id) } })} style={styles.row}><View style={styles.ruleInfo}><Text style={styles.ruleName}>:{rule.emoji}:</Text><Text style={styles.ruleDescription}>{categoryNames[rule.category]} · 수정하기 ›</Text></View></Pressable></Card>)}
        <Text style={styles.note}>규칙은 새로 누르는 이모지부터 적용됩니다. 이전에 저장한 메시지는 그대로 유지돼요.</Text>
      </>}
  </>
}
const styles = StyleSheet.create({ label: { marginHorizontal: 26, color: color.muted, fontSize: 13, marginBottom: 10 }, picker: { marginHorizontal: 24, marginBottom: 25, gap: 8 }, choice: { padding: 13, backgroundColor: color.pale, borderRadius: 12, borderWidth: 1, borderColor: color.border }, selected: { backgroundColor: color.lavenderPale, borderColor: color.lavender }, choiceText: { color: color.muted, fontSize: 14 }, selectedText: { color: color.ink, fontWeight: '700' }, subhead: { color: color.ink, fontSize: 18, fontWeight: '700', marginHorizontal: 26, marginBottom: 14 }, row: { flexDirection: 'row', alignItems: 'center' }, emoji: { fontSize: 26, marginRight: 15 }, ruleInfo: { flex: 1 }, ruleName: { color: color.ink, fontSize: 16, fontWeight: '700' }, ruleDescription: { color: color.muted, fontSize: 13, marginTop: 5 }, toggle: { width: 44, height: 26, borderRadius: 20, backgroundColor: '#D7D3DF', justifyContent: 'center', paddingHorizontal: 3 }, toggleOn: { backgroundColor: color.lavender }, knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: color.white }, knobOn: { alignSelf: 'flex-end' }, add: { marginHorizontal: 24 }, note: { color: color.muted, fontSize: 12, lineHeight: 19, marginHorizontal: 26, marginTop: 20 } })

import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import { getMessage, resetCategories, updateCategories } from '../../../features/messages/api/messages'
import { categories, categoryNames, type Category } from '../../../features/rules/api/rules'
import { errorMessage } from '../../../shared/api/ApiError'
import { useFocusData } from '../../../shared/model/useFocusData'
import { Button, ErrorState, Header, Heading, Loading, Page } from '../../../shared/ui/Kit'
import { color } from '../../../shared/ui/theme'

export default function CategoryEditor() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const messageId = Number(id)
  const load = useCallback(() => getMessage(messageId), [messageId])
  const { data, loading, error, reload } = useFocusData(load)
  const [edited, setSelected] = useState<Category[] | null>(null)
  const [busy, setBusy] = useState(false)
  const selected = edited ?? data?.categories.map((entry) => entry.category) ?? []
  async function save() {
    setBusy(true)
    try { await updateCategories(messageId, selected); router.back() }
    catch (cause) { Alert.alert('분류를 저장하지 못했어요', errorMessage(cause)) } finally { setBusy(false) }
  }
  async function reset() {
    setBusy(true)
    try { await resetCategories(messageId); router.back() }
    catch (cause) { Alert.alert('분류를 되돌리지 못했어요', errorMessage(cause)) } finally { setBusy(false) }
  }
  return <Page><Header back title="분류 수정" />
    {loading && !data ? <Loading /> : error ? <ErrorState message={error} retry={() => void reload()} /> : data ? <>
      <Heading eyebrow="ORGANIZE" title="분류 바꾸기" description={'필요한 분류를 여러 개 선택할 수 있어요.\n선택을 모두 해제해도 메시지는 보관함에 남습니다.'} />
      <View style={styles.options}>{categories.map((category) => <Pressable key={category} onPress={() => setSelected(selected.includes(category) ? selected.filter((value) => value !== category) : [...selected, category])} style={[styles.option, selected.includes(category) && styles.selected]} accessibilityRole="checkbox" accessibilityState={{ checked: selected.includes(category) }}><Text style={styles.optionText}>{categoryNames[category]}</Text><Text style={styles.check}>{selected.includes(category) ? '✓' : '○'}</Text></Pressable>)}</View>
      <View style={styles.actions}><Button label={busy ? '저장 중...' : '저장하기'} disabled={busy} onPress={() => void save()} />{data.categoriesCustomized ? <Button label="이모지 분류로 되돌리기" disabled={busy} secondary onPress={() => void reset()} /> : null}</View>
    </> : null}
  </Page>
}
const styles = StyleSheet.create({ options: { gap: 10, paddingHorizontal: 24 }, option: { borderRadius: 16, borderWidth: 1, borderColor: color.border, padding: 20, flexDirection: 'row', justifyContent: 'space-between' }, selected: { backgroundColor: color.lavenderPale, borderColor: color.lavender }, optionText: { color: color.ink, fontSize: 16, fontWeight: '600' }, check: { color: '#7B61B0', fontSize: 18 }, actions: { padding: 24, marginTop: 20 } })

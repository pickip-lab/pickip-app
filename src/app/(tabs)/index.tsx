import { router, useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { providerNames, providers, type Provider } from '../../features/connections/api/connections'
import { listMessages, type CapturedMessage } from '../../features/messages/api/messages'
import { categories, categoryNames, type Category } from '../../features/rules/api/rules'
import { errorMessage } from '../../shared/api/ApiError'
import { CategoryChip } from '../../shared/ui/CategoryChip'
import { Button, Empty, Header, Heading } from '../../shared/ui/Kit'
import { color } from '../../shared/ui/theme'

export default function Inbox() {
  const [category, setCategory] = useState<Category | null>(null)
  const [provider, setProvider] = useState<Provider | null>(null)
  const [items, setItems] = useState<CapturedMessage[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const generation = useRef(0)
  const pageInFlight = useRef(false)
  const filters = { category: category ?? undefined, provider: provider ?? undefined }
  const reload = useCallback(() => {
    const request = ++generation.current
    pageInFlight.current = false
    setLoading(true); setLoadingMore(false); setError(null); setItems([]); setCursor(null)
    void listMessages({ category: category ?? undefined, provider: provider ?? undefined })
      .then((page) => { if (request === generation.current) { setItems(page.items); setCursor(page.nextCursor) } })
      .catch((cause: unknown) => { if (request === generation.current) setError(errorMessage(cause)) })
      .finally(() => { if (request === generation.current) setLoading(false) })
  }, [category, provider])
  useFocusEffect(useCallback(() => { void reload(); return () => { generation.current += 1 } }, [reload]))
  async function more() {
    if (!cursor || loading || pageInFlight.current) return
    pageInFlight.current = true
    const request = generation.current
    setLoadingMore(true)
    try {
      const page = await listMessages(filters, cursor)
      if (request === generation.current) {
        setItems((previous) => [...previous, ...page.items.filter((item) => !previous.some((old) => old.id === item.id))])
        setCursor(page.nextCursor)
      }
    } catch (cause) { if (request === generation.current) setError(errorMessage(cause)) }
    finally { if (request === generation.current) { pageInFlight.current = false; setLoadingMore(false) } }
  }
  return <SafeAreaView style={styles.page} edges={['top']}><FlatList
    data={items} keyExtractor={(item) => String(item.id)} contentContainerStyle={styles.content}
    onRefresh={() => void reload()} refreshing={loading && items.length > 0}
    onEndReached={() => void more()} onEndReachedThreshold={0.35}
    ListHeaderComponent={<><Header /><Heading eyebrow="YOUR SPACE" title="내 보관함" description="골라 둔 메시지를 한곳에서 다시 꺼내보세요." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {([[null, '전체'], ...categories.map((item) => [item, categoryNames[item]])] as [Category | null, string][]).map(([value, label]) => <Pressable key={label} onPress={() => setCategory(value)} style={[styles.filter, category === value && styles.filterActive]}><Text style={[styles.filterText, category === value && styles.filterTextActive]}>{label}</Text></Pressable>)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.providerFilters}>
        {([[null, '모든 플랫폼'], ...providers.map((item) => [item, providerNames[item]])] as [Provider | null, string][]).map(([value, label]) => <Pressable key={label} onPress={() => setProvider(value)} style={[styles.providerFilter, provider === value && styles.providerActive]}><Text style={styles.providerText}>{label}</Text></Pressable>)}
      </ScrollView>
    </>}
    renderItem={({ item }) => <Pressable onPress={() => router.push(`/messages/${item.id}`)} style={styles.message} accessibilityRole="button"><View style={styles.messageTop}><Text style={styles.source}>{providerNames[item.provider]}</Text><Text style={styles.meta}> · #{item.channelName ?? item.channelId}</Text><Text style={styles.time}>{new Date(item.capturedAt).toLocaleDateString('ko-KR')}</Text></View><Text style={styles.body} numberOfLines={3}>{item.messageText}</Text><View style={styles.chips}>{item.categories.map((entry) => <CategoryChip key={entry.category} category={entry.category} />)}</View></Pressable>}
    ListEmptyComponent={loading ? <ActivityIndicator style={styles.loading} color={color.lavender} /> : error ? <Empty title="메시지를 불러오지 못했어요" description={error} action={<Button label="다시 시도" onPress={() => void reload()} secondary />} /> : <Empty title="아직 보관한 메시지가 없어요" description="플랫폼을 연결하고 이모지 규칙을 설정해 보세요." action={<Button label="수집 규칙 보기" onPress={() => router.push('/(tabs)/rules')} />} />}
    ListFooterComponent={loadingMore ? <ActivityIndicator style={styles.loading} color={color.lavender} /> : error && items.length ? <Button label="더 보기 다시 시도" onPress={() => void more()} secondary /> : undefined}
  /></SafeAreaView>
}
const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: color.white }, content: { paddingBottom: 32 }, filters: { paddingHorizontal: 24, gap: 8 }, filter: { borderRadius: 22, backgroundColor: color.pale, paddingHorizontal: 17, paddingVertical: 10 }, filterActive: { backgroundColor: color.ink }, filterText: { color: color.muted, fontWeight: '700', fontSize: 13 }, filterTextActive: { color: color.white }, providerFilters: { paddingHorizontal: 24, paddingVertical: 15, gap: 8 }, providerFilter: { borderRadius: 12, borderWidth: 1, borderColor: color.border, paddingHorizontal: 13, paddingVertical: 8 }, providerActive: { backgroundColor: color.lavenderPale, borderColor: color.lavender }, providerText: { color: color.ink, fontSize: 12 }, message: { paddingVertical: 18, paddingHorizontal: 25, borderBottomWidth: 1, borderBottomColor: color.border }, messageTop: { flexDirection: 'row', alignItems: 'center' }, source: { color: color.ink, fontSize: 13, fontWeight: '800' }, meta: { color: color.muted, fontSize: 12, flex: 1 }, time: { color: color.muted, fontSize: 11 }, body: { color: color.ink, fontSize: 16, lineHeight: 24, fontWeight: '600', marginTop: 11 }, chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }, loading: { marginTop: 80 } })

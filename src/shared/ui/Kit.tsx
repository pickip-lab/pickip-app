import type { PropsWithChildren, ReactNode } from 'react'
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View, type ImageStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { color } from './theme'

const icon = require('../assets/pickip-icon.png')

export function Page({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
  return <SafeAreaView style={styles.page} edges={['top']}>
    {scroll ? <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">{children}</ScrollView> : children}
  </SafeAreaView>
}

export function Brand({ dark = false }: { dark?: boolean }) {
  return <View style={styles.brand}><Image source={icon} style={styles.brandIcon} /><Text style={[styles.brandText, dark && { color: color.white }]}>PICKIP</Text></View>
}

export function Header({ title, back = false, right }: { title?: string; back?: boolean; right?: ReactNode }) {
  return <View style={styles.header}>
    {back ? <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="뒤로 가기" style={styles.back}><Text style={styles.backText}>‹</Text></Pressable> : <Brand />}
    {title ? <Text style={styles.headerTitle}>{title}</Text> : null}
    {right ?? <View style={styles.headerSpace} />}
  </View>
}

export function Heading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <View style={styles.heading}>
    <Text style={styles.eyebrow}>{eyebrow}</Text>
    <Text style={styles.title}>{title}</Text>
    {description ? <Text style={styles.description}>{description}</Text> : null}
  </View>
}

export function Button({ label, onPress, disabled, secondary, danger }: { label: string; onPress: () => void; disabled?: boolean; secondary?: boolean; danger?: boolean }) {
  return <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={[styles.button, secondary && styles.secondary, danger && styles.danger, disabled && { opacity: 0.45 }]}>
    <Text style={[styles.buttonText, secondary && { color: color.ink }, danger && { color: color.danger }]}>{label}</Text>
  </Pressable>
}

export function Card({ children }: PropsWithChildren) { return <View style={styles.card}>{children}</View> }
export function Divider() { return <View style={styles.divider} /> }
export function Loading({ label = '불러오는 중...' }: { label?: string }) {
  return <View style={styles.center}><ActivityIndicator color={color.lavender} /><Text style={styles.muted}>{label}</Text></View>
}
export function Empty({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <View style={styles.empty}><Image source={icon} style={styles.emptyIcon} /><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.muted}>{description}</Text>{action}</View>
}
export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return <Empty title="잠시 문제가 생겼어요" description={message} action={<Button label="다시 시도" onPress={retry} secondary />} />
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.white }, scroll: { paddingBottom: 36 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 }, brandIcon: { width: 29, height: 29, borderRadius: 8 } as ImageStyle, brandText: { color: color.ink, fontSize: 20, fontWeight: '800', letterSpacing: -1 },
  header: { height: 60, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 40, justifyContent: 'center' }, backText: { color: color.ink, fontSize: 34, lineHeight: 38 }, headerTitle: { color: color.ink, fontSize: 16, fontWeight: '700' }, headerSpace: { width: 40 },
  heading: { paddingHorizontal: 26, paddingTop: 28, paddingBottom: 28 }, eyebrow: { color: '#8A79BF', fontSize: 11, fontWeight: '800', letterSpacing: 2.5, marginBottom: 13 },
  title: { color: color.ink, fontSize: 31, fontWeight: '800', letterSpacing: -1.3 }, description: { color: color.muted, fontSize: 15, lineHeight: 23, marginTop: 12 },
  button: { minHeight: 54, borderRadius: 16, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, marginTop: 12 },
  secondary: { backgroundColor: color.pale, borderWidth: 1, borderColor: color.border }, danger: { backgroundColor: '#FFF1F2' }, buttonText: { color: color.white, fontSize: 16, fontWeight: '700' },
  card: { backgroundColor: color.white, borderRadius: 20, borderWidth: 1, borderColor: color.border, padding: 20, marginHorizontal: 24, marginBottom: 12 },
  divider: { height: 1, backgroundColor: color.border, marginVertical: 20 },
  center: { alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: 180, gap: 14 }, muted: { color: color.muted, fontSize: 14, lineHeight: 22, textAlign: 'center' },
  empty: { alignItems: 'center', padding: 36, marginTop: 48, gap: 12 }, emptyIcon: { width: 65, height: 65, borderRadius: 18, marginBottom: 10 } as ImageStyle, emptyTitle: { fontSize: 20, fontWeight: '700', color: color.ink },
})

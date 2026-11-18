import { Tabs } from 'expo-router'
import { Text } from 'react-native'
import { color } from '../../shared/ui/theme'

const icons = { index: '▣', connections: '◈', rules: '✦', profile: '○' } as const
export default function TabsLayout() {
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: color.ink, tabBarInactiveTintColor: color.muted, tabBarStyle: { height: 66, paddingTop: 7, paddingBottom: 8, borderTopColor: color.border, backgroundColor: color.white }, tabBarLabelStyle: { fontSize: 11, fontWeight: '700' } }}>
    <Tabs.Screen name="index" options={{ title: '보관함', tabBarIcon: ({ color: tint }) => <Text style={{ color: tint, fontSize: 21 }}>{icons.index}</Text> }} />
    <Tabs.Screen name="connections" options={{ title: '플랫폼', tabBarIcon: ({ color: tint }) => <Text style={{ color: tint, fontSize: 21 }}>{icons.connections}</Text> }} />
    <Tabs.Screen name="rules" options={{ title: '수집 규칙', tabBarIcon: ({ color: tint }) => <Text style={{ color: tint, fontSize: 21 }}>{icons.rules}</Text> }} />
    <Tabs.Screen name="profile" options={{ title: '내 정보', tabBarIcon: ({ color: tint }) => <Text style={{ color: tint, fontSize: 21 }}>{icons.profile}</Text> }} />
  </Tabs>
}

import { Image, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const pickipIcon = require('../shared/assets/pickip-icon.png')

export function StartScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image source={pickipIcon} style={styles.icon} accessibilityLabel="PICKIP 로고" />
        <Text style={styles.tagline}>Pick it, Keep it.</Text>
        <Text style={styles.title}>PICKIP</Text>
        <Text style={styles.description}>중요한 메시지를 한곳에 보관하는 공간을 준비하고 있습니다.</Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0A11', justifyContent: 'center', paddingHorizontal: 24 },
  content: { alignItems: 'center' },
  icon: { width: 96, height: 96, borderRadius: 24, marginBottom: 32 },
  tagline: { color: '#B8A4F0', fontSize: 14, fontWeight: '600', letterSpacing: 1.1, marginBottom: 12 },
  title: { color: '#F8F7FB', fontSize: 52, fontWeight: '700', letterSpacing: -3 },
  description: { color: '#C7C4D0', fontSize: 16, lineHeight: 26, textAlign: 'center', marginTop: 24, maxWidth: 320 },
})

import { StyleSheet, Text, View } from 'react-native'
import { categoryNames, type Category } from '../../features/rules/api/rules'
import { color } from './theme'

export function CategoryChip({ category }: { category: Category }) {
  return <View style={styles.chip}><Text style={styles.text}>{categoryNames[category]}</Text></View>
}
const styles = StyleSheet.create({ chip: { alignSelf: 'flex-start', backgroundColor: color.lavenderPale, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 5, marginRight: 5, marginTop: 5 }, text: { color: '#7258A8', fontSize: 12, fontWeight: '700' } })

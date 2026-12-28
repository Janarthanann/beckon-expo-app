import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

/** Figma `Page Dots`: the active dot stretches to 20 × 8 in `bg/brand`, the others are 8pt `border/strong`. */
export function PageDots({ count = 3, active }: { count?: number; active: number }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityLabel={`Page ${active + 1} of ${count}`}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i === active ? { width: 20, backgroundColor: colors.bg.brand } : { backgroundColor: colors.border.strong }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});

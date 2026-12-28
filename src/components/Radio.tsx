import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from './Icon';

/**
 * Figma `Radio` 16069:551, 22pt. On: a `bg/brand` disc with a 14pt `icon/on-brand` check; off: a 2pt `border/strong` ring.
 * Option Card and settings lists use it; the row around it handles the press.
 * `mark="dot"` (single-choice Option Cards, Figma `Choice=Single`): on = a 2pt `bg/brand` ring around a 10pt `bg/brand` dot. The default
 * check is the kit's check-circle selection mark (Payment and contact rows, multi-select Option Cards).
 */
export function Radio({ selected, mark = 'check' }: { selected?: boolean; mark?: 'check' | 'dot' }) {
  const { colors } = useTheme();
  const on = mark === 'dot' ? { borderWidth: 2, borderColor: colors.bg.brand } : { backgroundColor: colors.bg.brand };
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[styles.radio, selected ? on : { borderWidth: 2, borderColor: colors.border.strong }]}
    >
      {selected && mark === 'dot' ? <View style={[styles.dot, { backgroundColor: colors.bg.brand }]} /> : null}
      {selected && mark === 'check' ? <Icon name="check" size={14} color={colors.icon.onBrand} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  radio: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
});

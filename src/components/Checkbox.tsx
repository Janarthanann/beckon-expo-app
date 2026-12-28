import { Pressable, StyleSheet, View } from 'react-native';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from './Icon';

type Props = {
  checked?: boolean;
  /** Makes the box itself pressable (a selection tick). Leave it out when the row around it handles the press. */
  onChange?: (checked: boolean) => void;
  accessibilityLabel?: string;
};

/**
 * Figma `Checkbox` 16069:556, 22pt, r6. On: a `bg/brand` square with a 14pt `icon/on-brand` check; off: a 2pt `border/strong`
 * outline.
 */
export function Checkbox({ checked = false, onChange, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const box = (
    <View style={[styles.box, checked ? { backgroundColor: colors.bg.brand } : { borderWidth: 2, borderColor: colors.border.strong }]}>
      {checked ? <Icon name="check" size={14} color={colors.icon.onBrand} /> : null}
    </View>
  );
  if (!onChange) {
    return (
      <View accessibilityElementsHidden importantForAccessibility="no">
        {box}
      </View>
    );
  }
  return (
    <Pressable
      onPress={() => {
        haptics.tick();
        onChange(!checked);
      }}
      hitSlop={11}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      aria-checked={checked}
      accessibilityState={{ checked }}
    >
      {box}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { width: 22, height: 22, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});

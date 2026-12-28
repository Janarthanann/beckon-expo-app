import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  /**
   * Figma `Icon Button` 22:206 `Style`: Lifted (default), the house's round control: `bg/elevated` + 0.5pt
   * hairline + the `Shadow/Card` lift, for every small round button on the screens (nav bars and headers, Back and Locate over the maps,
   * the sheets' and cards' round buttons: Driver Card Call 44, Driver Request Decline 56, Share Trip copy 36, the Safety shield 44).
   * Plain (icon only), Brand (Apple Blue `bg/brand-solid`, white glyph: Composer's Send). Glass (`bg/glass` at 72% over a 24pt blur, 1pt
   * hairline) stays in the set, as in Figma, but no screen uses it.
   */
  variant?: 'glass' | 'plain' | 'brand' | 'lifted';
  /** Large 56 (22pt glyph), Medium 44 (20), Small 36 (18), or any diameter (40 → 18pt glyph). */
  size?: 'large' | 'medium' | 'small' | number;
  /** Glyph size; defaults by size. */
  iconSize?: number;
  /** Glyph colour; defaults to `icon/primary` (`icon/on-brand` on Brand). */
  color?: string;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const BOX = { large: 56, medium: 44, small: 36 } as const;
const GLYPH = (box: number) => (box >= 56 ? 22 : box >= 44 ? 20 : 18);

/** Figma `Icon Button`: Style × Size, plus the lifted round control. */
export function IconButton({ icon, variant = 'lifted', size = 'medium', iconSize, color, onPress, disabled, accessibilityLabel, style }: Props) {
  const { colors, effects } = useTheme();
  const box = typeof size === 'number' ? size : BOX[size];
  const glyph = <Icon name={icon} size={iconSize ?? GLYPH(box)} color={color ?? (variant === 'brand' ? colors.icon.onBrand : colors.icon.primary)} />;
  const round = { width: box, height: box, borderRadius: box / 2 };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      aria-disabled={!!disabled}
      accessibilityLabel={accessibilityLabel ?? icon}
      hitSlop={box < 44 ? (44 - box) / 2 : 0}
      style={({ pressed }) => [{ width: box, height: box }, disabled && styles.disabled, pressed && styles.pressed, style]}
    >
      {variant === 'glass' ? (
        <Glass radius={box / 2} opacity={0.72} style={[styles.base, round, { borderWidth: 1, borderColor: colors.border.default }]}>
          {glyph}
        </Glass>
      ) : variant === 'lifted' ? (
        <View style={[styles.base, round, styles.hairline, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift]}>{glyph}</View>
      ) : (
        <View style={[styles.base, round, { backgroundColor: variant === 'brand' ? colors.bg.brandSolid : 'transparent' }]}>{glyph}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  hairline: { borderWidth: 0.5 },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
});

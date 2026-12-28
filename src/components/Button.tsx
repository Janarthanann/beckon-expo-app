import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { TypeStyle } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

/**
 * Figma `Button` 22:187 `Style`: Primary = Apple Blue (`bg/brand-solid` #0040DD, white label; one per screen), Inverse = ink (`bg/inverse`),
 * Secondary = lifted (`bg/elevated` + 0.5pt hairline + `Shadow/Card`), Ghost = text only, Danger = red text.
 */
export type ButtonVariant = 'primary' | 'inverse' | 'secondary' | 'ghost' | 'danger';
type Size = 'large' | 'medium' | 'small';

type Props = {
  label: string;
  variant?: ButtonVariant;
  size?: Size;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  disabled?: boolean;
  /** Stretch to the parent's width (most screen-level actions). */
  block?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/** Figma sizes: Large 56 (Title/S, 20pt icons, 24 sides, 8 gap), Medium 44 (Label/L, 18, 20, 6), Small 36 (Label/M, 16, 16, 6). */
const SIZES: Record<Size, { height: number; paddingHorizontal: number; gap: number; text: TypeStyle; icon: number }> = {
  large: { height: 56, paddingHorizontal: 24, gap: 8, text: 'titleS', icon: 20 },
  medium: { height: 44, paddingHorizontal: 20, gap: 6, text: 'labelL', icon: 18 },
  small: { height: 36, paddingHorizontal: 16, gap: 6, text: 'labelM', icon: 16 },
};

/**
 * Pill button, Figma `Button`: Style × Size × State. Disabled, as Figma: Primary and Inverse turn flat grey (`bg/subtle`,
 * `text/disabled`, never pale blue); Secondary drops its lift to a flat `bg/surface` card at 40%; Ghost and Danger fade to 40%.
 */
export function Button({ label, variant = 'primary', size = 'large', leadingIcon, trailingIcon, disabled, block, onPress, onLongPress, accessibilityLabel, style }: Props) {
  const { colors, effects } = useTheme();
  const s = SIZES[size];
  const greyed = disabled && (variant === 'primary' || variant === 'inverse');
  const fill = greyed
    ? colors.bg.subtle
    : { primary: colors.bg.brandSolid, inverse: colors.bg.inverse, secondary: disabled ? colors.bg.surface : colors.bg.elevated, ghost: 'transparent', danger: 'transparent' }[variant];
  const ink = greyed
    ? colors.text.disabled
    : { primary: colors.text.onBrand, inverse: colors.text.onInverse, secondary: colors.text.primary, ghost: colors.text.primary, danger: colors.text.danger }[variant];
  const iconInk = greyed
    ? colors.text.disabled
    : { primary: colors.icon.onBrand, inverse: colors.icon.onInverse, secondary: colors.icon.primary, ghost: colors.icon.primary, danger: colors.text.danger }[variant];

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={700}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      aria-disabled={!!disabled}
      style={({ pressed }) => [
        styles.base,
        { height: s.height, paddingHorizontal: s.paddingHorizontal, gap: s.gap, backgroundColor: fill },
        variant === 'secondary' && [styles.hairline, { borderColor: colors.border.default }, !disabled && effects.lift],
        block ? styles.block : styles.hug,
        disabled ? !greyed && styles.disabled : pressed && styles.pressed,
        style,
      ]}
    >
      {leadingIcon ? <Icon name={leadingIcon} size={s.icon} color={iconInk} /> : null}
      <Txt variant={s.text} color={ink} numberOfLines={1}>
        {label}
      </Txt>
      {trailingIcon ? <Icon name={trailingIcon} size={s.icon} color={iconInk} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  hairline: { borderWidth: 0.5 },
  block: { alignSelf: 'stretch' },
  hug: { alignSelf: 'flex-start' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
});

import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

/** Figma `Chip` 23:79 `Tone`: Neutral (surface), Selected (inverse), and the Success / Warning / Danger status tags. */
export type ChipTone = 'neutral' | 'selected' | 'success' | 'warning' | 'danger';

type Props = {
  label: string;
  tone?: ChipTone;
  icon?: IconName;
  /** `small` 24pt tag ("On the way", "Required"), `large` 40pt filter chip ("Fastest"). */
  size?: 'small' | 'large';
  /** Side padding; Figma's filter row on Home tightens Large chips to 13 so four fit the 362 column. */
  paddingHorizontal?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Figma `Chip` 23:79: Tone × Size, always with the 0.5pt `border/default` hairline. Small = 24 tall, Label/S, 10 sides, 4 gap, 14pt
 * icon; Large = 40 tall, Label/L, 16 sides, 6 gap, 16pt icon. Neutral is `bg/surface` (a Small label is `text/secondary`, a Large one
 * `text/primary`); Selected is inverse (ink with white text in Light, white with ink text in Dark); status tags use the subtle fills
 * (neutral gray5 in Dark) with the status text colour. No accent tints.
 */
export function Chip({ label, tone = 'neutral', icon, size = 'small', paddingHorizontal, onPress, style }: Props) {
  const { colors } = useTheme();
  const bg = {
    neutral: colors.bg.surface,
    selected: colors.bg.inverse,
    success: colors.bg.successSubtle,
    warning: colors.bg.warningSubtle,
    danger: colors.bg.dangerSubtle,
  }[tone];
  const ink = {
    neutral: size === 'small' ? colors.text.secondary : colors.text.primary,
    selected: colors.text.onInverse,
    success: colors.text.success,
    warning: colors.text.warning,
    danger: colors.text.danger,
  }[tone];

  const body = (
    <>
      {icon ? <Icon name={icon} size={size === 'small' ? 14 : 16} color={ink} /> : null}
      <Txt variant={size === 'small' ? 'labelS' : 'labelL'} color={ink} numberOfLines={1}>
        {label}
      </Txt>
    </>
  );
  const chipStyle = [
    styles.base,
    styles[size],
    paddingHorizontal !== undefined && { paddingHorizontal },
    { backgroundColor: bg, borderColor: colors.border.default },
    style,
  ];

  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" aria-selected={tone === 'selected'} style={({ pressed }) => [chipStyle, pressed && { opacity: 0.7 }]}>
      {body}
    </Pressable>
  ) : (
    <View style={chipStyle}>{body}</View>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderRadius: 999, borderWidth: 0.5 },
  small: { height: 24, paddingHorizontal: 10, gap: 4 },
  large: { height: 40, paddingHorizontal: 16, gap: 6 },
});

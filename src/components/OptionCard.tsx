import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Radio } from './Radio';
import { Txt } from './Txt';

type Props = {
  title: string;
  subtitle?: string;
  icon: IconName;
  selected?: boolean;
  onPress?: () => void;
  /**
   * Figma `Choice`: Single (default) is one answer of a single-choice question, with the ring-and-dot radio; Multiple is one of several
   * answers that each turn on and off (Ride preferences' Quiet ride and Help with bags), with the kit's check-circle mark (the one
   * Payment and contact rows use) and a checkbox's role.
   */
  choice?: 'single' | 'multiple';
  /** The selected glyph's colour: `icon/brand` (default) or `icon/primary`. */
  selectedIcon?: 'brand' | 'primary';
};

/** Figma's 16pt padding. React Native counts a border in the layout and Figma doesn't, so the sides give the border's width back. */
const PADDING = 16;

/**
 * Figma `Option Card` 25:149 ("Quiet ride · Your driver keeps the chat to a minimum"): r20, 16pt padding, the icon tile, Label/L over
 * Body/S and the selection mark. Selected lifts to `bg/elevated` with the 1.5pt `border/brand` outline (2pt taller, as in Figma), a blue
 * glyph on the flat `bg/surface` icon tile (hairline). The text column keeps Figma's 240pt whatever the border, so a one-line subtitle in
 * Figma stays on one line on the phone.
 */
export function OptionCard({ title, subtitle, icon, selected, onPress, choice = 'single', selectedIcon = 'brand' }: Props) {
  const { colors } = useTheme();
  const border = selected ? 1.5 : 0.5;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={choice === 'multiple' ? 'checkbox' : 'radio'}
      aria-checked={!!selected}
      accessibilityState={{ checked: !!selected }}
      style={({ pressed }) => [
        styles.card,
        { borderWidth: border, paddingHorizontal: PADDING - border },
        selected ? { backgroundColor: colors.bg.elevated, borderColor: colors.border.brand } : { backgroundColor: colors.bg.surface, borderColor: colors.border.default },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={[styles.tile, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <Icon name={icon} size={20} color={selected && selectedIcon === 'brand' ? colors.icon.brand : colors.icon.primary} />
      </View>
      <View style={styles.text}>
        <Txt variant="labelL">{title}</Txt>
        {subtitle ? (
          <Txt variant="bodyS" tone="secondary">
            {subtitle}
          </Txt>
        ) : null}
      </View>
      <Radio selected={selected} mark={choice === 'multiple' ? 'check' : 'dot'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: PADDING, borderRadius: 20 },
  tile: { width: 40, height: 40, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});

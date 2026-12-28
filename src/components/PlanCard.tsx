import { Pressable, StyleSheet, View } from 'react-native';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon } from './Icon';
import { Txt } from './Txt';

type Props = {
  /** "Beckon One" */
  title: string;
  /** "No booking fee · 10% off Comfort" */
  subtitle: string;
  /** "$9.99" (Number/S) */
  amount: string;
  /** "per month" (Caption, `text/tertiary`) */
  period: string;
  /** Figma `Badge`: the inverse pill after the title ("Cancel anytime"). */
  badge?: string;
  selected?: boolean;
  onPress?: () => void;
};

/**
 * Figma `Plan Card` 25:174 (Selected = true | false): a plan to pick (r20, 18pt padding). Selected lifts to `bg/elevated` with the
 * 1.5pt `border/brand` outline and a filled radio (Apple Blue disc, white check); otherwise `bg/surface` with the hairline and a 1.5pt
 * `border/strong` ring. The title (Label/L) with its inverse badge (Caption), the subtitle (Body/S) and the price on the right.
 */
export function PlanCard({ title, subtitle, amount, period, badge, selected, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress ? () => {
        if (!selected) haptics.tick();
        onPress();
      } : undefined}
      disabled={!onPress}
      accessibilityRole="radio"
      aria-checked={!!selected}
      style={({ pressed }) => [
        styles.card,
        selected
          ? { backgroundColor: colors.bg.elevated, borderWidth: 1.5, borderColor: colors.border.brand }
          : { backgroundColor: colors.bg.surface, borderWidth: 0.5, borderColor: colors.border.default },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.radio, selected ? { backgroundColor: colors.bg.brand } : { borderWidth: 1.5, borderColor: colors.border.strong }]}>
        {selected ? <Icon name="check" size={14} color={colors.icon.onBrand} /> : null}
      </View>
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <Txt variant="labelL">{title}</Txt>
          {badge ? (
            <View style={[styles.badge, { backgroundColor: colors.bg.inverse }]}>
              <Txt variant="caption" tone="onInverse">
                {badge}
              </Txt>
            </View>
          ) : null}
        </View>
        <Txt variant="bodyS" tone="secondary">
          {subtitle}
        </Txt>
      </View>
      <View style={styles.price}>
        <Txt variant="numberS">{amount}</Txt>
        <Txt variant="caption" tone="tertiary">
          {period}
        </Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18, borderRadius: 20 },
  radio: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { height: 20, borderRadius: 999, paddingHorizontal: 8, justifyContent: 'center' },
  price: { alignItems: 'flex-end' },
});

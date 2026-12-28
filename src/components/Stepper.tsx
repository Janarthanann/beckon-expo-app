import { StyleSheet, View } from 'react-native';
import { haptics } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts } from '@/theme/tokens';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

type Props = {
  value: number;
  onChange?: (value: number) => void;
  /** How much each tap moves it ($1.00 for a tip). */
  step?: number;
  min?: number;
  max?: number;
  /** "custom tip" (Label/S under the amount). */
  unit?: string;
  /** Figma `Currency`: the "$" before the amount (on by default). */
  currency?: boolean;
  /** Decimals shown ("8.00"). */
  decimals?: number;
};

/**
 * Figma `Stepper` 25:122 ("$8.00 custom tip"): a `bg/surface` pill (hairline, 8pt padding, 12 gaps) with the lifted 44pt − and +
 * either side of the amount: "$" (SemiBold 18) and the figure (Number/M) over the unit (Label/S `text/secondary`). Each
 * step ticks.
 */
export function Stepper({ value, onChange, step = 1, min = 0, max = 999, unit, currency = true, decimals = 2 }: Props) {
  const { colors } = useTheme();
  const move = (d: number) => {
    const next = Math.max(min, Math.min(max, Math.round((value + d) * 100) / 100));
    if (next === value) return;
    haptics.tick();
    onChange?.(next);
  };
  return (
    <View style={[styles.pill, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]} accessibilityRole="adjustable" accessibilityValue={{ now: value, min, max, text: `${currency ? '$' : ''}${value.toFixed(decimals)}` }}>
      <IconButton icon="minus" variant="lifted" accessibilityLabel="Less" onPress={() => move(-step)} disabled={value <= min} />
      <View style={styles.value}>
        <View style={styles.amount}>
          {currency ? <Txt style={styles.dollar}>$</Txt> : null}
          <Txt variant="numberM">{value.toFixed(decimals)}</Txt>
        </View>
        {unit ? (
          <Txt variant="labelS" tone="secondary">
            {unit}
          </Txt>
        ) : null}
      </View>
      <IconButton icon="plus" variant="lifted" accessibilityLabel="More" onPress={() => move(step)} disabled={value >= max} />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 999, borderWidth: 0.5 },
  value: { minWidth: 96, alignItems: 'center' },
  amount: { flexDirection: 'row', alignItems: 'flex-start', gap: 1 },
  dollar: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 27 },
});

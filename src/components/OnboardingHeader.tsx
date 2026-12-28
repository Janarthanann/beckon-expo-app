import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

type Props = {
  /** Figma `Step` 1–10. */
  step: number;
  steps?: number;
  onBack?: () => void;
  /** Shows "Skip" on the right. */
  onSkip?: () => void;
};

/** Figma `Onboarding Header`: back button, progress bar and an optional Skip. */
export function OnboardingHeader({ step, steps = 10, onBack, onSkip }: Props) {
  const { colors } = useTheme();
  const progress = Math.min(1, step / steps);
  return (
    <View style={styles.bar}>
      <IconButton icon="caret-left" accessibilityLabel="Back" onPress={onBack} />
      <View
        style={[styles.track, { backgroundColor: colors.chart.track }]}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: steps, now: step }}
      >
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: colors.bg.brand }]} />
      </View>
      {onSkip ? (
        <Pressable onPress={onSkip} hitSlop={12} accessibilityRole="button">
          <Txt variant="labelL" tone="secondary">
            Skip
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 52, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 16 },
  track: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
});

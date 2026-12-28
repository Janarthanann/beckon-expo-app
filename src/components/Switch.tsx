import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { Easing, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { haptics } from '@/motion/haptics';
import { useReduceMotion } from '@/motion/timing';
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  value?: boolean;
  onValueChange?: (on: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/** The thumb's travel: 51 − 2 × 2 padding − 27. */
const TRAVEL = 20;

/**
 * Figma `Switch` 23:16, drawn on every platform: iOS 26's native switch is 64pt wide and ignores the thumb colour. 51 × 31 with a
 * 27pt thumb that slides in 200 ms (at once with Reduce Motion). On = `bg/brand` with an `icon/on-brand` thumb (white in Light, ink
 * in Dark); off = `bg/subtle` with a white thumb. Flipping it ticks (selection haptic).
 */
export function Switch({ value = false, onValueChange, disabled, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const reduced = useReduceMotion();
  const on = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    on.value = reduced ? (value ? 1 : 0) : withTiming(value ? 1 : 0, { duration: 200, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
  }, [value, reduced, on]);
  const off = colors.bg.subtle;
  const brand = colors.bg.brand;
  const thumbOn = colors.icon.onBrand;
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(on.value, [0, 1], [off, brand]) }));
  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: on.value * TRAVEL }],
    backgroundColor: interpolateColor(on.value, [0, 1], ['#FFFFFF', thumbOn]),
  }));
  return (
    <Pressable
      onPress={() => {
        if (!onValueChange) return;
        haptics.tick();
        onValueChange(!value);
      }}
      disabled={disabled || !onValueChange}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      aria-checked={value}
      accessibilityState={{ checked: value, disabled }}
      style={[styles.press, disabled && styles.disabled]}
    >
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.thumb, thumb]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  press: { alignSelf: 'center' },
  disabled: { opacity: 0.4 },
  track: { width: 51, height: 31, borderRadius: 16, padding: 2 },
  thumb: { width: 27, height: 27, borderRadius: 14, boxShadow: '0px 3px 8px rgba(0, 0, 0, 0.15), 0px 3px 1px rgba(0, 0, 0, 0.06)' },
});

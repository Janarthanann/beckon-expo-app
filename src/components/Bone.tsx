import { useEffect } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useReduceMotion } from '@/motion/timing';
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  width: DimensionValue;
  height: number;
  /** Defaults to fully rounded (height / 2). */
  radius?: number;
  /**
   * The text line it stands in for: the bone sits in a box this tall, centred (Figma's bones for a 22pt line are 9pt, 7pt down; for
   * an 18pt line 8pt, 5pt down), so swapping text for bones keeps the layout.
   */
  line?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * `Bone` (Home · Loading): a `bg/subtle` placeholder where server data goes, while the
 * labels around it stay. Bones pulse every 1.2 s (down to 55% and back); with Reduce Motion they hold still.
 */
export function Bone({ width, height, radius, line, style }: Props) {
  const { colors } = useTheme();
  const reduced = useReduceMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (reduced) {
      cancelAnimation(opacity);
      opacity.value = 1;
      return;
    }
    opacity.value = withRepeat(withTiming(0.55, { duration: 600, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity, reduced]);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const bone = <Animated.View style={[{ width, height, borderRadius: radius ?? height / 2, backgroundColor: colors.bg.subtle }, pulse, line ? null : style]} />;
  if (!line) return bone;
  return <View style={[{ height: line, paddingTop: Math.ceil((line - height) / 2) }, style]}>{bone}</View>;
}

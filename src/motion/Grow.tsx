import { type ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { ease, itemProgress, type Stagger } from './timing';

/**
 * A bar that rises (or, `axis="width"`, runs out) to its size as its turn in a chart's `Stagger` comes up: bar `index` starts
 * `index × gap` ms in, `lag` ms later still (September's bar after October's). Height is in points; width is a 0–1 share of the
 * parent. The bar keeps its radius as it grows (it animates its size, not a scale).
 */
export function GrowBar({
  stagger,
  index,
  size,
  axis = 'height',
  lag = 0,
  style,
  children,
}: {
  stagger: Stagger;
  index: number;
  size: number;
  axis?: 'height' | 'width';
  lag?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const { progress, total, each, gap } = stagger;
  const curve = axis === 'height' ? ease.rise : ease.out;
  const animated = useAnimatedStyle(() => {
    const t = curve(itemProgress(progress.value, total, each, gap, index, lag));
    return axis === 'height' ? { height: Math.max(0, size * t) } : { width: `${Math.max(0, size * t) * 100}%` };
  });
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}


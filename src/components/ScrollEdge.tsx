import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';

type Props = {
  type?: 'tabBar' | 'homeIndicator' | 'statusBar';
  /** The ground it fades into: `bg/canvas` by default (pass the screen's own background). */
  color?: string;
};

/**
 * Figma `Scroll Edge`, Type=Tab bar: a 120pt band of `bg/canvas` at the bottom that fades content out behind the tab
 * bar (clear → 60% at 25% → 92% at 45% → solid from 60%). Type=Home indicator: 72pt (55% at 31%, solid from 61%).
 * `statusBar` is their counterpart at the top, for a scrolling screen with no header: the screen's own ground behind the transparent
 * status bar (the top safe area: solid, then clear over its last 20%), so scrolled content never runs under the clock and icons. It stays
 * inside the safe area, so a screen at rest looks the same; maps and photos that run under the status bar don't use it.
 */
export function ScrollEdge({ type = 'tabBar', color }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const hex = (color ?? colors.bg.canvas).slice(0, 7);
  const a = (o: number) => `${hex}${Math.round(o * 255).toString(16).padStart(2, '0')}`;
  if (type === 'statusBar') {
    if (insets.top <= 0) return null;
    return (
      <View pointerEvents="none" style={[styles.top, { height: insets.top }]}>
        <LinearGradient colors={[a(1), a(1), a(0)]} locations={[0, 0.8, 1]} style={StyleSheet.absoluteFill} />
      </View>
    );
  }
  const stops =
    type === 'tabBar'
      ? { colors: [a(0), a(0.6), a(0.92), a(1), a(1)] as const, locations: [0, 0.25, 0.45, 0.6, 1] as const, height: 120 }
      : { colors: [a(0), a(0.55), a(1), a(1)] as const, locations: [0, 0.31, 0.61, 1] as const, height: 72 };
  return (
    <View pointerEvents="none" style={[styles.edge, { height: stops.height }]}>
      <LinearGradient colors={stops.colors} locations={stops.locations} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  edge: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
});

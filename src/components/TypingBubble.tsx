import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { LogoGlyph } from './Logo';

function Dot({ delay }: { delay: number }) {
  const { colors } = useTheme();
  const v = useSharedValue(0.3);
  useEffect(() => {
    v.value = withDelay(delay, withRepeat(withTiming(1, { duration: 450 }), -1, true));
  }, [v, delay]);
  const style = useAnimatedStyle(() => ({ opacity: v.value }));
  return <Animated.View style={[styles.dot, { backgroundColor: colors.icon.tertiary }, style]} />;
}

/** Ask Beckon's bubble while a reply is on its way: the 28pt Logo Glyph (as Figma `Chat Bubble`, From=Assistant) and three dots fading in turn. */
export function TypingBubble() {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityLabel="Beckon is typing">
      <View style={styles.avatar}>
        <LogoGlyph size={28} />
      </View>
      <View style={[styles.bubble, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <Dot delay={0} />
        <Dot delay={150} />
        <Dot delay={300} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  avatar: { width: 28, height: 28 },
  bubble: { flexDirection: 'row', gap: 5, paddingVertical: 16, paddingHorizontal: 16, borderRadius: 20, borderTopLeftRadius: 6, borderWidth: 0.5 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
});

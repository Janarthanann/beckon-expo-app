import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { authHref } from '@/data/auth';
import { AppleSheet, SignInView } from '@/features/auth';
import { ease, useReduceMotion } from '@/motion';
import { useTheme } from '@/theme/ThemeProvider';

/** How long the sheet takes to rise, and to fall. */
const IN_MS = 340;
const OUT_MS = 240;

/**
 * Auth · 04 Apple sign-in (`/auth/apple`, Sign in's "Continue with Apple"; Figma Light 10014:14071, Dark 12021:2952, 4:21 PM): the Sign in
 * with Apple sheet rises over Sign in, behind Figma's dim (`bg/overlay`), while the logo and title move up into view (logo at y 110,
 * title at 214). Share My Email / Hide My Email is a real choice. Continue signs in (→ 06 Account found); the close button or a tap on
 * the dim lowers the sheet back onto Sign in. A real app hands this to iOS (Sign in with Apple); the sheet here is drawn.
 */
export default function AppleSignIn() {
  const router = useRouter();
  const { colors } = useTheme();
  const reduced = useReduceMotion();
  const progress = useSharedValue(0);
  const [share, setShare] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    progress.set(reduced ? 1 : withTiming(1, { duration: IN_MS, easing: ease.out }));
  }, [progress, reduced]);

  /** Lower the sheet, then move on. */
  const leave = (then: () => void) => {
    if (leaving) return;
    setLeaving(true);
    progress.set(reduced ? 0 : withTiming(0, { duration: OUT_MS, easing: ease.out }));
    setTimeout(then, reduced ? 0 : OUT_MS);
  };

  const dim = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <View style={styles.fill}>
      <SignInView progress={progress} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg.overlay }, dim]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => leave(() => router.back())} accessibilityLabel="Close" />
      </Animated.View>
      <AppleSheet
        progress={progress}
        share={share}
        onShare={setShare}
        onClose={() => leave(() => router.back())}
        onContinue={() => leave(() => router.replace(authHref.found))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

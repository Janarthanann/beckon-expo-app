import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FocusStatusBar, Logo } from '@/components';
import { launchHref, SPLASH_MS } from '@/data/launch';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Launch · 01 Splash (`/launch`, the kit picker's "Start from launch"; Figma Light 10014:12459, Dark 12021:2279, 4:19 PM): the Full logo
 * at 1.5× (the 60pt glyph and "beckon" in ExtraBold 48, 242 × 60) on the canvas, its top at y 397. It hands over to the Welcome pager
 * (`/launch/welcome`) after 1.2 s, or at a tap; `?hold=1` stays on the splash.
 */
export default function Splash() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { hold } = useLocalSearchParams<{ hold?: string }>();
  const held = hold === '1';
  useEffect(() => {
    if (held) return;
    const t = setTimeout(() => router.replace(launchHref.welcome), SPLASH_MS);
    return () => clearTimeout(t);
  }, [router, held]);
  return (
    <Pressable
      onPress={() => router.replace(launchHref.welcome)}
      accessibilityRole="button"
      accessibilityLabel="Beckon"
      style={[styles.fill, { backgroundColor: colors.bg.canvas }]}
    >
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <Logo scale={1.5} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Figma: the logo's centre at y 427, 10pt above the screen's (437).
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 20 },
});

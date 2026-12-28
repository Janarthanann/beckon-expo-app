import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useNavigation, usePathname, useRootNavigationState, useRouter } from 'expo-router';
import { getFocusedRouteNameFromRoute } from 'expo-router/react-navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, FocusStatusBar, Icon, Logo, Txt } from '@/components';
import { authHref, lockScreen } from '@/data/auth';
import { haptics, useReduceMotion } from '@/motion';
import { useHydrated } from '@/store/persist';
import { usePrivacy } from '@/store/usePrivacy';
import { useTheme } from '@/theme/ThemeProvider';

/** Auth · 08 Face ID lock. */
export const LOCK_ROUTE = '/auth/lock';

/** Away from the app at least this long (background → active) and the lock comes back: 1 minute. Launch always locks. */
export const LOCK_AFTER_MS = 60_000;

/**
 * Where the lock never shows: the kit picker (`/`), the rider app's signed-out flows (Launch, Auth, Onboarding) and the driver app (the
 * lock is the rider app's: Auth · 08).
 */
const OPEN = ['/launch', '/auth', '/onboarding', '/driver'];
const isOpen = (path: string) => path === '/' || OPEN.some((p) => path === p || path.startsWith(`${p}/`));

type NestedRoute = { state?: { index?: number; routes?: { name: string }[] }; params?: { screen?: unknown } };

/**
 * The screen on top of a nested stack's route. React Navigation keeps the child state under a private key that only
 * `getFocusedRouteNameFromRoute` reads (`route.state` and `route.params` are empty when the root stack asks for the options of a
 * freshly pushed `/auth/lock`); the `screen` it was opened with is the fallback.
 */
function focusedChild(route: NestedRoute) {
  const focused = getFocusedRouteNameFromRoute(route as Parameters<typeof getFocusedRouteNameFromRoute>[0]);
  if (focused) return focused;
  const routes = route.state?.routes;
  if (routes?.length) return routes[route.state?.index ?? routes.length - 1]?.name;
  return typeof route.params?.screen === 'string' ? route.params.screen : undefined;
}

/**
 * The root stack's options for `auth`: while the Face ID lock is on top, the whole Auth stack fades in over the app as a full-screen
 * modal (so it covers a sheet that was open too) and can't be swiped away (nor Welcome back swiped into sign-in); otherwise it
 * pushes like any screen (`card`).
 */
export function authScreenOptions({ route }: { route: unknown }) {
  const top = focusedChild(route as NestedRoute);
  if (top === 'lock') return { presentation: 'fullScreenModal', animation: 'fade', gestureEnabled: false } as const;
  if (top === 'welcome-back') return { presentation: 'card', gestureEnabled: false } as const;
  return { presentation: 'card' } as const;
}

/**
 * Beckon's optional Face ID lock (`usePrivacy.lock`, off by default; Account › Privacy › Face ID lock turns it on and shows it at once):
 * while it's on, the rider app opens on the lock screen (`/auth/lock`) over its first screen, and comes back to it after
 * `LOCK_AFTER_MS` in the background. The kit picker is the kit's launcher, so the rider app "launches" each time it opens from the
 * picker (Open, after a relaunch or a sign out), and when a link opens a rider screen straight away. Signing in (Auth) and Onboarding
 * lead into Home without it: they are the identity check. Call it once in the root layout; `ready` = the navigator is on screen.
 */
export function useAppLock(ready: boolean) {
  const router = useRouter();
  const pathname = usePathname();
  const navReady = !!useRootNavigationState()?.key;
  const hydrated = useHydrated([usePrivacy]);
  const where = useRef(pathname);
  const before = useRef<string | null>(null);
  useEffect(() => {
    where.current = pathname;
  }, [pathname]);

  // The rider app's launch: its first screen after the kit picker (or the first screen of all, opened by a link).
  useEffect(() => {
    if (!ready || !navReady || !hydrated) return;
    const from = before.current;
    before.current = pathname;
    if (isOpen(pathname) || (from !== null && from !== '/')) return;
    if (!usePrivacy.getState().lock) return;
    // Once that screen is in place (a deep link keeps its place underneath).
    const t = setTimeout(() => {
      if (!isOpen(where.current)) router.push(LOCK_ROUTE);
    }, 350);
    return () => clearTimeout(t);
  }, [ready, navReady, hydrated, pathname, router]);

  // Back from the background, after LOCK_AFTER_MS away.
  useEffect(() => {
    let left: number | null = null;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') left = Date.now();
      else if (state === 'active' && left !== null) {
        const away = Date.now() - left;
        left = null;
        if (usePrivacy.getState().lock && away >= LOCK_AFTER_MS && !isOpen(where.current)) router.push(LOCK_ROUTE);
      }
    });
    return () => sub.remove();
  }, [router]);

}

/**
 * Auth · 08 Face ID lock (Figma Light 14142:3825, Dark 14142:3855, 4:24 PM): the 72pt Logo Glyph at y 232, "Unlock Beckon" (Display/M)
 * over "Your cards and saved places stay hidden until it’s you." (Body/M `text/secondary`), the Face ID tile 72pt lower (64pt r20, flat
 * `bg/surface` with the hairline, the 32pt `icon/brand` scan glyph) over "Face ID" (Meta/S), and "Use passcode" (Ghost Medium) 8pt above
 * the home indicator. Tapping Face ID "scans" for a moment (the glyph breathes), checks, and unlocks back to the screen underneath; "Use
 * passcode" unlocks too. A real app hands both to iOS (expo-local-authentication in a development build); this one is visual.
 */
export function LockScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const reduced = useReduceMotion();
  const [state, setState] = useState<'locked' | 'scanning' | 'done'>('locked');
  const breathe = useSharedValue(1);

  const unlock = () => {
    // Close the Auth stack this screen sits in, back to the app underneath. Opened cold (by its link, with only the kit picker
    // underneath), land on Home instead.
    const parent = navigation.getParent();
    const state = parent?.getState();
    const below = state ? state.routes[state.index - 1] : undefined;
    if (parent?.canGoBack() && below && below.name !== 'index') parent.goBack();
    else router.dismissTo(authHref.home);
  };

  useEffect(() => {
    if (state !== 'scanning') return;
    if (!reduced) breathe.value = withRepeat(withSequence(withTiming(0.9, { duration: 260 }), withTiming(1, { duration: 260 })), -1);
    const scan = setTimeout(() => {
      cancelAnimation(breathe);
      breathe.value = withTiming(1, { duration: 120 });
      haptics.success();
      setState('done');
    }, 760);
    return () => clearTimeout(scan);
  }, [state, reduced, breathe]);

  useEffect(() => {
    if (state !== 'done') return;
    const t = setTimeout(unlock, 280);
    return () => clearTimeout(t);
    // `unlock` reads the navigation at the time it runs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const glyph = useAnimatedStyle(() => ({ transform: [{ scale: breathe.value }] }));

  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas, paddingTop: insets.top + LOCK_TOP, paddingBottom: insets.bottom + 8 }]}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} hidden={false} />
      <View style={styles.center}>
        <Logo type="mark" scale={72 / 56} />
        <View style={styles.titles}>
          <Txt variant="displayM" align="center">
            {lockScreen.title}
          </Txt>
          <Txt variant="bodyM" tone="secondary" align="center" style={styles.body}>
            {lockScreen.body}
          </Txt>
        </View>
        <Pressable
          onPress={() => state === 'locked' && setState('scanning')}
          accessibilityRole="button"
          accessibilityLabel="Unlock with Face ID"
          style={({ pressed }) => [styles.tile, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, pressed && styles.pressed]}
        >
          <Animated.View style={glyph}>
            <Icon name={state === 'done' ? 'check' : 'scan'} size={32} color={colors.icon.brand} />
          </Animated.View>
        </Pressable>
        <Txt variant="metaS" tone="secondary" style={styles.faceId}>
          {state === 'scanning' ? lockScreen.scanning : state === 'done' ? lockScreen.unlocked : lockScreen.faceId}
        </Txt>
      </View>
      <Button
        label={lockScreen.passcode}
        variant="ghost"
        size="medium"
        style={styles.passcode}
        onPress={() => {
          haptics.success();
          unlock();
        }}
      />
    </View>
  );
}

/** Figma: the Logo mark at y 232, 170pt under the 62pt status bar of the iPhone 17 Pro. */
const LOCK_TOP = 170;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', paddingHorizontal: 20 },
  titles: { marginTop: 24, gap: 8, alignSelf: 'stretch' },
  body: { paddingHorizontal: 20 },
  tile: { marginTop: 72, width: 64, height: 64, borderRadius: 20, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.97 }] },
  faceId: { marginTop: 10 },
  passcode: { alignSelf: 'center' },
});

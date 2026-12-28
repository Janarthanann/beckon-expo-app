import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { useNavigation, useRoute } from 'expo-router';
import { cancelAnimation, Easing, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';

/**
 * Beckon's motion curves. Everything settles in ≈500–900 ms; nothing loops.
 * - `out`: a gentle ease-out (quint) for rolls, lines, rings and fills.
 * - `rise`: an ease-out with a ~5% overshoot, for bars rising.
 */
export const ease = {
  // `bezierFn` gives a plain worklet function, usable in `withTiming` and inside animated styles alike.
  out: Easing.bezierFn(0.22, 1, 0.36, 1),
  rise: Easing.bezierFn(0.34, 1.32, 0.64, 1),
} as const;

/**
 * True while iOS Reduce Motion (on the web, `prefers-reduced-motion`) is on. With it on, motion shows its final state at once and the
 * haptics stay. Reanimated's `useReducedMotion` gives the value on the first render; the listener follows the setting live.
 */
export function useReduceMotion() {
  const initial = useReducedMotion();
  const [reduced, setReduced] = useState(initial);
  useEffect(() => {
    let alive = true;
    let remove: (() => void) | undefined;
    try {
      const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (on: boolean) => alive && setReduced(on));
      remove = () => sub?.remove?.();
      AccessibilityInfo.isReduceMotionEnabled()
        .then((on) => alive && setReduced(on))
        .catch(() => {});
    } catch {
      // No AccessibilityInfo (static rendering): keep the first value.
    }
    return () => {
      alive = false;
      remove?.();
    };
  }, []);
  return reduced;
}

type TransitionEvent = { data?: { closing?: boolean } };

/** Routes that have finished appearing, so pieces that mount later on a screen already in view start at once. */
const appeared = new Set<string>();

/**
 * True once the screen is in place, so draw-ins are seen whole: after the native stack's `transitionEnd` for this route (sent when the
 * screen has appeared: at the end of a push or slide-up, and right away for a screen shown without animation, like a tab root or a
 * deep link) or for the stack it opens with (a nested stack's first screen). Pieces mounting on a screen already in view are ready at once.
 * On the web (no native transitions) it's ready after a beat; a cap covers a missed event.
 */
export function useScreenReady() {
  const navigation = useNavigation();
  const { key } = useRoute();
  const [ready, setReady] = useState(() => Platform.OS !== 'web' && appeared.has(key));
  useEffect(() => {
    if (ready) return;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      appeared.add(key);
      setReady(true);
    };
    // A native-stack event; other navigators never send it, so the cap decides there. A nested stack's first screen comes in with its
    // parent's transition (a flow's first screen sliding up over the tabs), so that counts too.
    type Listen = (event: string, cb: (e: TransitionEvent) => void) => () => void;
    const onEnd = (e: TransitionEvent) => {
      if (!e?.data?.closing) finish();
    };
    const off = (navigation.addListener as unknown as Listen)('transitionEnd', onEnd);
    const parent = navigation.getParent();
    const offParent = parent ? (parent.addListener as unknown as Listen)('transitionEnd', onEnd) : undefined;
    const cap = setTimeout(finish, Platform.OS === 'web' ? 40 : 900);
    return () => {
      off();
      offParent?.();
      clearTimeout(cap);
    };
  }, [navigation, key, ready]);
  return ready;
}

/**
 * A 0 → 1 progress that runs once the screen is ready (linear in time; pieces apply their own easing). With Reduce Motion it is 1
 * from the start. `enabled: false` holds it at 0 (e.g. until a sequence reaches it).
 */
export function useDrawIn({ duration = 700, delay = 0, enabled = true }: { duration?: number; delay?: number; enabled?: boolean } = {}): SharedValue<number> {
  const reduced = useReduceMotion();
  const ready = useScreenReady();
  const progress = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) {
      cancelAnimation(progress);
      progress.value = 1;
      return;
    }
    if (!ready || !enabled) return;
    progress.value = withDelay(delay, withTiming(1, { duration, easing: Easing.linear }));
  }, [reduced, ready, enabled, delay, duration, progress]);
  return progress;
}

/** A draw-in shared by a chart's pieces: `count` items, each `each` ms long and starting `gap` ms after the one before. */
export type Stagger = { progress: SharedValue<number>; total: number; each: number; gap: number };

export function useStagger(count: number, { each = 460, gap = 55, delay = 0 }: { each?: number; gap?: number; delay?: number } = {}): Stagger {
  const total = each + gap * Math.max(0, count - 1);
  const progress = useDrawIn({ duration: total, delay });
  return { progress, total, each, gap };
}

/** Item `index`'s own 0–1 progress inside a stagger (`lag` ms shifts it later, e.g. September's bar after October's). */
export function itemProgress(progress: number, total: number, each: number, gap: number, index: number, lag = 0) {
  'worklet';
  const t = (progress * total - index * gap - lag) / each;
  return t <= 0 ? 0 : t >= 1 ? 1 : t;
}

import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

/** No haptics on the web (expo-haptics has no web feedback worth keeping). */
const ON = Platform.OS !== 'web';

/** Fire and forget: a device without a Taptic Engine (or the Simulator) just stays quiet. */
function quiet(feedback: () => Promise<void>) {
  if (!ON) return;
  feedback().catch(() => {});
}

/** `times` beats of `feedback`, `gap` ms apart (a haptic pattern). */
function repeat(feedback: () => Promise<void>, times: number, gap: number) {
  for (let i = 0; i < times; i++) setTimeout(() => quiet(feedback), i * gap);
}

const heavy = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

/**
 * Beckon's named haptics (expo-haptics). They stay on with Reduce Motion: it turns the motion off, not the feedback.
 * - `tick`: a selection tick (quantity steppers, switches, segmented controls, tips, radios, a chart scrub crossing a point).
 * - `tap`: a light impact (card and row taps, tabs, chips).
 * - `success`: a success notification (ride confirmed, PIN matched, trip complete, a swipe confirmed).
 * - `start`: a medium, confirming impact (Confirm Standard, Go online).
 * - `arriving`: a notification-style alert ("Elena is here", arriving at SEA).
 * - `request`: the driver's new request, the strongest: three heavy impacts in quick succession.
 */
export const haptics = {
  tick: () => quiet(() => Haptics.selectionAsync()),
  tap: () => quiet(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  success: () => quiet(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  start: () => quiet(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  arriving: () => quiet(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  request: () => repeat(heavy, 3, 120),
};

/** Wraps a press handler so it ticks (or taps) first. Returns `undefined` for no handler, so `disabled={!onPress}` still works. */
export function withHaptic<A extends unknown[]>(handler: ((...args: A) => void) | undefined, kind: keyof typeof haptics = 'tap') {
  if (!handler) return undefined;
  return (...args: A) => {
    haptics[kind]();
    handler(...args);
  };
}

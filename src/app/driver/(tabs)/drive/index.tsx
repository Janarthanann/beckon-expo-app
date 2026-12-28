import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { drive, startHref } from '@/data/driverStart';
import { BreakSheet, DriveMap, DriveTopBar, GoOnlineSheet, OnlineSheet } from '@/features/drive';
import { haptics } from '@/motion/haptics';
import { useShift, useShiftToday, type ShiftStatus } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';
import { FocusStatusBar } from '@/components';

const STATES: ShiftStatus[] = ['offline', 'online', 'break'];

/**
 * The Drive tab (`/driver/drive`), Driver · Getting started 06–08 on the shift store (`useShift`):
 * - 06 Go online (Figma Light 18091:11672, Dark 18096:6599, 4:18 PM): offline, $184.00 today, "9 trips · 5 h 12 m online today", Go online.
 * - 07 Online, waiting (18091:11781 / 18096:6706, 4:21; `?state=online`): the searching rings around Elena, "Finding your next ride",
 *   $184.00 · 9 · 5 h 14 m and Go offline. Maya's 4:25 request comes in on Drive a few seconds later: it pushes `/driver/trip` (Driving
 *   01) with a fade and the request haptic. If it passes, it comes in again after going offline and online. `?hold=1` keeps it from
 *   coming (for screenshots).
 * - 08 Break (18091:11895 / 18096:6816, 3:54; `?state=break`): no demand shading, "On a break", 24 min left, Go online now. Tap the
 *   Online pill to take a break, and the On a break pill (or Go online now) to end it.
 * - After the SEA trip (no Figma frame): $219.10 · 10 trips · 5 h 51 m, no new request, and Elena off this map (she's at SEA). While she's
 *   in the SEA queue (`useShift.inQueue`: Join SEA queue, until Leave queue) the sheet has the queue's copy.
 */
export default function Drive() {
  const router = useRouter();
  const { isDark } = useTheme();
  const focused = useIsFocused();
  const { state, hold } = useLocalSearchParams<{ state?: string; hold?: string }>();
  const status = useShift((s) => s.status);
  const step = useShift((s) => s.step);
  const tripDone = useShift((s) => s.tripDone);
  const inQueue = useShift((s) => s.inQueue);
  const passed = useShift((s) => s.passed);
  const today = useShiftToday();

  // A link opens the state Figma draws (`?state=online`): 06–08 come before the SEA trip, so the shift starts fresh in that status, and
  // Drive comes to the front (a link to a tab doesn't close the driver screens above it).
  const linked = STATES.find((s) => s === state);
  const navigation = useNavigation();
  useEffect(() => {
    if (!linked) return;
    const shift = useShift.getState();
    shift.reset();
    shift.setStatus(linked);
    if (!navigation.isFocused()) router.dismissTo(startHref.drive);
  }, [linked, navigation, router]);

  // Maya's request comes in on Drive itself a few seconds after Elena goes online (one request: the story's; once it passes, it waits
  // for her to go offline and online again).
  useEffect(() => {
    if (!focused || hold || status !== 'online' || step !== 'none' || tripDone || passed) return;
    const timer = setTimeout(() => {
      haptics.request();
      useShift.getState().setStep('request');
      router.push(startHref.request);
    }, drive.requestAfter);
    return () => clearTimeout(timer);
  }, [focused, hold, status, step, tripDone, passed, router]);

  const { goOnline, goOffline, takeBreak } = useShift.getState();
  return (
    <View style={styles.fill}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <DriveMap elena={!tripDone} demand={status !== 'break'} searching={status === 'online'} />
      <DriveTopBar status={status} earned={today.total} onStatus={status === 'online' ? takeBreak : status === 'break' ? goOnline : undefined} />
      {status === 'offline' ? (
        <GoOnlineSheet today={today} onGoOnline={goOnline} onFilters={() => haptics.tap()} />
      ) : status === 'online' ? (
        <OnlineSheet today={today} queue={inQueue} onGoOffline={goOffline} />
      ) : (
        <BreakSheet today={today} onGoOnline={goOnline} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

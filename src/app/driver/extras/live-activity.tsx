import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { FocusStatusBar, Txt } from '@/components';
import { extrasLinks, liveActivity } from '@/data/driverExtras';
import { DriverLiveActivity, LockControl, LockWallpaper } from '@/features/driverExtras';
import { withHaptic } from '@/motion';
import { fitLine, fonts } from '@/theme/tokens';

/** Figma's status bar is 54pt; the Lock Screen's date sits 32 under it, the clock right after. */
const STATUS_BAR = 54;

/** The Lock Screen clock: Manrope Bold 100 on a 104pt line (Figma's raw text, no text style), white on the wallpaper. */
const CLOCK = { ...fitLine({ fontFamily: fonts.bold, fontSize: 100, lineHeight: 104 }), letterSpacing: -2 };

/**
 * Driver extras · 01 Live Activity (Figma Light 18124:4049, Dark 18124:4099): the Lock Screen at 4:41 with the driver's Live Activity, on
 * the way to SEA (4:54 PM drop-off, 13 min, 6.9 mi left), over the iOS wallpaper with the Flashlight and Camera controls. A preview:
 * tapping the Live Activity opens the trip it shows (Driving 05 On trip to SEA, with a close back to Drive); swipe back to leave.
 */
export default function DriverLiveActivityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, STATUS_BAR) + 32;
  return (
    <View style={styles.fill}>
      {/* Hidden, as on the rider's Lock Screens: the device's 9:41 would contradict the story's 4:41 (Figma's frame has no time). */}
      <FocusStatusBar style="light" hidden />
      <LockWallpaper />
      <View style={[styles.clock, { top }]} accessible accessibilityRole="header" accessibilityLabel={`${liveActivity.date}, ${liveActivity.time}`}>
        <Txt variant="titleXS" color="#FFFFFF" align="center">
          {liveActivity.date}
        </Txt>
        <Txt color="#FFFFFF" align="center" style={CLOCK}>
          {liveActivity.time}
        </Txt>
      </View>
      <Pressable
        onPress={withHaptic(() => router.push(extrasLinks.onTrip))}
        accessibilityRole="button"
        accessibilityHint="Opens the trip"
        style={({ pressed }) => [styles.activity, pressed && styles.pressed]}
      >
        <DriverLiveActivity />
      </Pressable>
      <View style={[styles.control, styles.left]}>
        <LockControl icon="flashlight" label="Flashlight" />
      </View>
      <View style={[styles.control, styles.right]}>
        <LockControl icon="camera" label="Camera" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  clock: { position: 'absolute', left: 0, right: 0 },
  // Figma: the Live Activity's bottom edge 120pt above the screen's, 16 from the sides; the controls 56 up, 46 in.
  activity: { position: 'absolute', left: 16, right: 16, bottom: 120 },
  pressed: { opacity: 0.85 },
  control: { position: 'absolute', bottom: 56 },
  left: { left: 46 },
  right: { right: 46 },
});

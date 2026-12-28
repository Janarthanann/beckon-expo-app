import { Pressable, StyleSheet, View } from 'react-native';
import { Notification, Txt } from '@/components';
import { lockScreen, to } from '@/data/extras';
import { At, BeckonIcon, LockButtons, LockClock, LockDate, SYSTEM, Wallpaper, useOpen } from '@/features/extras';
import { LockCircle, LockInline, LockRect } from '@/features/widgets';

/**
 * iOS Extras · 02 Lock Screen (Figma Light 10014:31758, Dark 12017:13589) at 4:23 (story time; the status bar is hidden so the simulator's
 * own clock doesn't contradict it): "Fri 20 · SEA · 26 min" above the clock, the nearby-cars ring (4 min → Home), "Standard · $38.20 · At
 * Departures by 4:54" (→ Ride options) and the 4:22 "Time to leave for SEA" push (→ Ask Beckon's plan: leave now).
 */
export default function LockScreenPreview() {
  const open = useOpen();
  const n = lockScreen.notification;
  return (
    <Wallpaper statusBar={false}>
      <LockDate>
        <Pressable onPress={() => open(to.ride)} accessibilityRole="button" accessibilityLabel={`${lockScreen.date}, ${lockScreen.inline}`} style={styles.date}>
          <Txt variant="labelL" color={SYSTEM.white}>
            {lockScreen.date}
          </Txt>
          <LockInline icon="airplane-takeoff-fill" text={lockScreen.inline} />
        </Pressable>
      </LockDate>
      <LockClock time={lockScreen.time} />
      <At x={71} y={238}>
        <Pressable onPress={() => open(to.home)} accessibilityRole="button" accessibilityLabel={`Cars nearby, ${lockScreen.nearby}`}>
          <LockCircle kind="nearby" label={lockScreen.nearby} />
        </Pressable>
      </At>
      <At x={159} y={238}>
        <Pressable onPress={() => open(to.ride)} accessibilityRole="button" accessibilityLabel={`${lockScreen.rect.title}, ${lockScreen.rect.detail}`}>
          <LockRect title={lockScreen.rect.title} detail={lockScreen.rect.detail} />
        </Pressable>
      </At>
      <At x={16} bottom={874 - 732}>
        <View style={styles.notification}>
          <Notification title={n.title} body={n.body} time={n.time} appIcon={<BeckonIcon size={38} />} onPress={() => open(to.askPlan)} />
        </View>
      </At>
      <LockButtons />
    </Wallpaper>
  );
}

const styles = StyleSheet.create({
  date: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  notification: { width: 370 },
});

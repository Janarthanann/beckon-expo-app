import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Button, DialogOverlay } from '@/components';
import { cancelCopy, listOrder, scheduledRides, scheduleHref, type ScheduledRideId } from '@/data/schedule';
import { ScheduledRidesView, useDrawsBackdrop, useToList } from '@/features/schedule';
import { haptics } from '@/motion/haptics';
import { useSchedule } from '@/store/useSchedule';

const RIDES: ScheduledRideId[] = ['monday23', 'return', 'monday30'];

/**
 * Schedule & share · 11 Cancel a scheduled ride (Figma Light 18085:1012, Dark 18085:1001; 12:46 PM): the alert over Scheduled rides,
 * "Cancel your Monday ride?" (Mon, Nov 23 · 8:40 AM, Home → Work), "Keep ride" (Primary) or "Cancel ride" (Danger), which cancels it and
 * goes back to the list. `?ride=return` / `?ride=monday30` ask about those rides. Opened from outside the flow (or by link), it draws
 * the list Figma shows behind it. Presentation: sheet (a transparent modal; the overlay is `bg/overlay`).
 */
export default function CancelRide() {
  const router = useRouter();
  const { ride: param } = useLocalSearchParams<{ ride?: string }>();
  const id = RIDES.find((r) => r === param) ?? 'monday23';
  const ride = scheduledRides[id];
  const at = useSchedule((s) => s.rides[id]);
  const cancel = useSchedule((s) => s.cancel);
  // Over the flow's own screens (the list, Change ride, Reserve confirmed) the alert shows them; otherwise it draws the list.
  const cold = useDrawsBackdrop('schedule/');
  const toList = useToList();
  const list = id === 'monday30' ? scheduleHref.listAfterAsk : scheduleHref.list;
  const keep = () => {
    haptics.tap();
    if (cold) router.replace(list);
    else router.back();
  };
  const confirm = () => {
    haptics.success();
    cancel(id);
    toList(list);
  };
  return (
    <View style={styles.fill}>
      {cold ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <ScheduledRidesView ids={id === 'monday30' ? listOrder.afterAsk : listOrder.before} />
        </View>
      ) : null}
      <DialogOverlay onDismiss={keep}>
        <Alert title={ride.cancelTitle} message={cancelCopy.message(ride, at.time)}>
          <Button label={cancelCopy.keep} block onPress={keep} />
          <Button label={cancelCopy.cancel} variant="danger" block onPress={confirm} />
        </Alert>
      </DialogOverlay>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

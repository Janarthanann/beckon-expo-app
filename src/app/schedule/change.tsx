import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { Button, ListGroup, ListRow, NavBar, Screen, Txt } from '@/components';
import { changeCopy, rideWhen, scheduledRides, type ScheduledRideId } from '@/data/schedule';
import { tapOnly, TimeChips } from '@/features/schedule';
import { haptics } from '@/motion/haptics';
import { useSchedule } from '@/store/useSchedule';

/**
 * Schedule & share · 10 Change a scheduled ride (Figma Light 18085:1011, Dark 18085:1000; 12:45 PM): her usual Monday ride (Mon, Nov 23,
 * 8:40 AM): date, pickup, drop-off, ride and payment, the pickup times 8:30 · 8:40 · 8:50 AM (with the arrival, 12 min later), "Cancel
 * this ride" (the cancel alert) and "Save changes". `?ride=monday30` is the Nov 30 ride Ask Beckon books. Presentation: card (a Close
 * bar).
 */
export default function ChangeRide() {
  const router = useRouter();
  const { ride: param } = useLocalSearchParams<{ ride?: string }>();
  const id: ScheduledRideId = param === 'monday30' ? 'monday30' : 'monday23';
  const ride = scheduledRides[id];
  const at = useSchedule((s) => s.rides[id]);
  const setTime = useSchedule((s) => s.setTime);
  const [time, pick] = useState(at.time);
  const rows = changeCopy.rows(ride);
  const save = () => {
    haptics.success();
    setTime(id, time);
    router.back();
  };
  return (
    <Screen header={<NavBar title={changeCopy.title} leading="close" />} topGap={8} gap={20} footerBottom={14} footer={<Button label={changeCopy.action} block onPress={save} />}>
      <View style={styles.title}>
        <Txt variant="kicker" tone="secondary">
          {ride.kicker}
        </Txt>
        <Txt variant="titleL">{rideWhen(at.day, at.time)}</Txt>
      </View>
      <ListGroup>
        {rows.map((r, i) => (
          <ListRow key={r.label} icon={r.icon} label={r.label} value={r.value} chevron={false} onPress={tapOnly} divider={i < rows.length - 1} />
        ))}
      </ListGroup>
      <View style={styles.section}>
        <Txt variant="titleXS">{changeCopy.pickupTime}</Txt>
        <TimeChips times={ride.times} selected={time} onSelect={pick} />
        <Txt variant="metaS" tone="secondary">
          {changeCopy.detail(ride, time)}
        </Txt>
      </View>
      <ListGroup>
        <ListRow
          icon="trash"
          label={changeCopy.cancel}
          danger
          chevron={false}
          onPress={() => router.push(id === 'monday23' ? ('/schedule/cancel' as Href) : ({ pathname: '/schedule/cancel', params: { ride: id } } as Href))}
        />
      </ListGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { gap: 4 },
  section: { gap: 10 },
});

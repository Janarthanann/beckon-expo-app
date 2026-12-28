import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, NavBar, Screen, TripRouteCard, Txt } from '@/components';
import { later, scheduleCopy, scheduledRides, scheduleHref } from '@/data/schedule';
import { MonthCalendar, TimeChips } from '@/features/schedule';
import { haptics } from '@/motion/haptics';
import { useSchedule } from '@/store/useSchedule';

/**
 * Schedule & share · 01 Schedule a ride (Figma Light 12017:13018, Dark 12018:15269; 12:41 PM): Maya's return from SEA. The route card
 * (SEA · Arrivals, Lower Drive at the pickup time → Home, 28 min later), the November calendar (today the 20th, the 29th chosen) and the
 * pickup times (3:00 · 3:15 · 3:30 PM), with the driver's 10-minute window. "Set pickup time" carries the pick to Return trip (03).
 * Presentation: card (a Close bar, as Figma).
 */
export default function ScheduleRide() {
  const router = useRouter();
  const booked = useSchedule((s) => s.rides.return);
  const setDraft = useSchedule((s) => s.setDraft);
  const [day, setDay] = useState(booked.day);
  const [time, setTime] = useState(booked.time);
  const ride = scheduledRides.return;
  const next = () => {
    haptics.tap();
    setDraft({ day, time });
    router.push(scheduleHref.returnTrip);
  };
  return (
    <Screen
      header={<NavBar title={scheduleCopy.title} leading="close" />}
      topGap={8}
      gap={20}
      footerBottom={14}
      footer={<Button label={scheduleCopy.action} block onPress={next} />}
    >
      <TripRouteCard pickup={{ ...scheduleCopy.pickup, time }} destination={{ ...scheduleCopy.destination, time: later(time, ride.minutes) }} />
      <MonthCalendar selected={day} onSelect={setDay} />
      <View style={styles.section}>
        <Txt variant="titleXS">{scheduleCopy.pickupTime(day)}</Txt>
        <TimeChips times={ride.times} selected={time} onSelect={setTime} />
        <Txt variant="metaS" tone="secondary">
          {scheduleCopy.window(time)}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
});

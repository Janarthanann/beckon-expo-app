import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Button, Icon, IconButton, ListGroup, ListRow, ScheduledRideCard, Screen, Txt } from '@/components';
import { confirmedCopy, rideWhen, scheduledRides, scheduleHref } from '@/data/schedule';
import { tapOnly, useCloseFlow, useToList } from '@/features/schedule';
import { haptics, withHaptic } from '@/motion/haptics';
import { useSchedule } from '@/store/useSchedule';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Schedule & share · 09 Reserve confirmed (Figma Light 18085:1010, Dark 18085:999; 12:43 PM): the Apple Blue check, "Your ride is
 * reserved", the RESERVED card (Sun, Nov 29 · 3:15 PM, SEA · Arrivals, Lower Drive → Home, Comfort · est. $48.60; Change → Schedule a
 * ride, Cancel ride → the cancel alert) and "Add to Calendar". "Done" goes to Scheduled rides; × closes the booking. Presentation: card
 * (the lifted × 8pt under the status bar, no title).
 */
export default function ReserveConfirmed() {
  const router = useRouter();
  const { colors } = useTheme();
  const at = useSchedule((s) => s.rides.return);
  const close = useCloseFlow();
  const toList = useToList();
  const ride = scheduledRides.return;
  useEffect(() => {
    haptics.success();
  }, []);
  return (
    <Screen
      header={
        <View style={styles.bar}>
          <IconButton icon="x" accessibilityLabel={confirmedCopy.close} onPress={close} />
        </View>
      }
      topGap={34}
      gap={24}
      footerBottom={14}
      footer={<Button label={confirmedCopy.action} block onPress={withHaptic(() => toList())} />}
    >
      <View style={styles.hero}>
        <View style={[styles.check, { backgroundColor: colors.bg.brandSolid }]}>
          <Icon name="check" size={36} color={colors.icon.onBrand} />
        </View>
        <Txt variant="titleL" align="center">
          {confirmedCopy.title}
        </Txt>
        <Txt variant="bodyM" tone="secondary" align="center">
          {confirmedCopy.body}
        </Txt>
      </View>
      <ScheduledRideCard
        kicker={confirmedCopy.kicker}
        when={rideWhen(at.day, at.time)}
        pickup={ride.pickup}
        destination={ride.destination}
        details={`${ride.rideType} · ${ride.price}`}
        onChange={withHaptic(() => router.push(scheduleHref.schedule))}
        onCancel={withHaptic(() => router.push({ pathname: '/schedule/cancel', params: { ride: 'return' } } as Href))}
      />
      <ListGroup>
        <ListRow icon="calendar-plus" label={confirmedCopy.calendar} onPress={tapOnly} />
      </ListGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { height: 52, paddingTop: 8, paddingHorizontal: 20, alignItems: 'flex-start' },
  hero: { alignItems: 'center', gap: 12 },
  check: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
});

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AirportQueueCard, Button, Icon, IconButton, NavBar, ReceiptRow, Screen, SectionHeader, Txt } from '@/components';
import { complete, tripHref } from '@/data/driving';
import { usd } from '@/data/story';
import { RollingNumber } from '@/motion';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Driving 08 Trip complete (`/driver/trip/complete`; Figma Light 18093:21776, Dark 18097:1099, 4:55 PM): the lifted close, the
 * Apple Blue check badge, "TRIP COMPLETE · 4:54 PM", "+$35.10" (Number/Hero, rolling up), "Added to today: $219.10 · 10 trips", the
 * receipt (fare $29.10, Maya's $6.00 tip, You earned $35.10) and "Next up at SEA" with the SEA queue (#14, about 22 min). Join SEA queue
 * (`airplane-takeoff`) → 09 Rate rider, then the queue; Go offline → Drive, offline; close → Drive.
 */
export default function TripComplete() {
  const router = useRouter();
  const { colors } = useTheme();
  // Being here means the trip is done (also when opened by link): Drive and Earnings show $219.10 · 10 trips.
  useEffect(() => {
    const shift = useShift.getState();
    if (!shift.tripDone) shift.completeTrip();
  }, []);
  const close = () => router.dismissTo(tripHref.drive);
  return (
    <Screen
      header={<NavBar left={null} right={<IconButton icon="x" accessibilityLabel="Close" onPress={close} />} />}
      topGap={12}
      gap={20}
      footerGap={12}
      footerBottom={12}
      footerFade={false}
      footer={
        <>
          <Button
            label={complete.goOffline}
            variant="ghost"
            size="medium"
            style={styles.centre}
            onPress={() => {
              useShift.getState().goOffline();
              close();
            }}
          />
          <Button
            label={complete.join}
            leadingIcon="airplane-takeoff"
            block
            onPress={() => {
              useShift.getState().joinQueue();
              router.replace(tripHref.rate);
            }}
          />
        </>
      }
    >
      <View style={[styles.badge, { backgroundColor: colors.bg.brandSolid }]}>
        <Icon name="check" size={28} color={colors.icon.onBrand} />
      </View>
      <View style={styles.header}>
        <Txt variant="kicker" tone="brand">
          {complete.kicker}
        </Txt>
        <RollingNumber value={complete.earned} format={(n) => `+${usd(n)}`} variant="numberHero" accessibilityLabel={`Plus ${usd(complete.earned)}`} />
        <Txt variant="bodyM" tone="secondary">
          {complete.added}
        </Txt>
      </View>
      <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        {complete.lines.map((l) => (
          <ReceiptRow key={l.label} label={l.label} value={l.value} />
        ))}
        <ReceiptRow type="total" label={complete.total.label} value={complete.total.value} />
      </View>
      <View style={styles.next}>
        <SectionHeader title={complete.nextUp} />
        <AirportQueueCard title={complete.queue.title} wait={complete.queue.wait} place={complete.queue.place} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centre: { alignSelf: 'center' },
  badge: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  header: { gap: 4 },
  card: { borderRadius: 24, borderWidth: 0.5, paddingVertical: 6, paddingHorizontal: 16 },
  next: { gap: 8 },
});

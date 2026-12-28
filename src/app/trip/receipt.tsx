import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, IconButton, NavBar, ReceiptRow, Screen, TripRouteCard, Txt } from '@/components';
import { usd } from '@/data/story';
import { tripHref, tripReceipt, tripRoute } from '@/data/trip';
import { ElenaRow } from '@/features/trip';
import { haptics } from '@/motion/haptics';
import { tipAmount, useTrip } from '@/store/useTrip';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Your ride · 08 Receipt (Figma Light 12018:19920, Dark 12020:13459; 4:56 PM): $44.20 paid with Card •• 4417 · Personal, the trip from 11th
 * Ave & E Pine St (4:28 PM) to SEA · Departures (4:54 PM), the fare ($38.20) and Maya's tip, how she rated Elena, and "Email receipt". The
 * tip and stars are the ones she chose on Rate & tip. Back goes Home; Share and Email only answer the tap.
 */
export default function Receipt() {
  const router = useRouter();
  const { colors } = useTheme();
  const stars = useTrip((s) => s.stars);
  const tip = tipAmount(useTrip((s) => s.tip));
  const total = tripReceipt.fare + tip;
  return (
    <Screen
      header={
        <NavBar
          title={tripReceipt.title}
          onBack={() => router.dismissTo(tripHref.home)}
          right={<IconButton icon="export" accessibilityLabel="Share the receipt" onPress={haptics.tap} />}
        />
      }
      topGap={16}
    >
      <View style={styles.total}>
        <Txt variant="kicker" tone="secondary">
          {tripReceipt.kicker}
        </Txt>
        <Txt variant="numberL">{usd(total)}</Txt>
        <Txt variant="metaM" tone="secondary">
          {tripReceipt.paidWith}
        </Txt>
      </View>
      <TripRouteCard pickup={tripRoute.pickup} destination={tripRoute.destination} />
      <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <ReceiptRow label={tripReceipt.fareLabel} value={usd(tripReceipt.fare)} />
        <ReceiptRow label={tripReceipt.tipLabel} value={usd(tip)} />
        <ReceiptRow type="total" value={usd(total)} />
        <View style={[styles.hairline, { backgroundColor: colors.border.default }]} />
        <ReceiptRow type="payment" label={tripReceipt.payment} value={tripReceipt.at} />
      </View>
      <ElenaRow subtitle={tripReceipt.rated(stars, tip)} />
      <Button label={tripReceipt.email} variant="secondary" leadingIcon="envelope" block onPress={haptics.tap} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  total: { gap: 4 },
  card: { borderRadius: 24, borderWidth: 0.5, paddingVertical: 8, paddingHorizontal: 16 },
  hairline: { height: 0.5 },
});

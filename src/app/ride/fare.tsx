import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BottomSheet, FareBreakdown, ListRow, Txt } from '@/components';
import { fareSheet, rideHref } from '@/data/ride';
import { useCloseThen } from '@/features/ride';

/**
 * Request a ride · 04 Fare breakdown (Figma Light 12017:14476, Dark 12018:16618, 4:24 PM), a sheet over 01: "Standard · 11th Ave & E Pine
 * St → SEA · Departures", base $2.50 + distance $20.44 + time $9.10 + airport fee $4.16 + booking fee $2.00 = $38.20, the price-lock note
 * and "Beckon One: no booking fee" (→ Account 05 Beckon One). From 01: tap the selected Standard.
 */
export default function Fare() {
  const router = useRouter();
  const closeThen = useCloseThen();
  return (
    <BottomSheet title={fareSheet.title} onClose={() => router.back()}>
      <View style={styles.content}>
        <Txt variant="bodyM" tone="secondary">
          {fareSheet.body}
        </Txt>
        <FareBreakdown lines={fareSheet.lines} total={fareSheet.total} />
        <Txt variant="bodyS" tone="secondary">
          {fareSheet.note}
        </Txt>
        <ListRow icon="hand-waving" label={fareSheet.one} onPress={() => closeThen(rideHref.beckonOne)} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
});

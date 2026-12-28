import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, RideOptionRow, Txt } from '@/components';
import { noDrivers, rideEta, rideHref, ridePrice, sheetHeight } from '@/data/ride';
import { rideOptions, usd, type RideTypeId } from '@/data/story';
import { MapScreen, MapSheet, PickupMap } from '@/features/ride';
import { TileIcon } from '@/features/wallet';
import { useRide } from '@/store/useRide';

/**
 * Request a ride · 10 No drivers nearby (Figma Light 12018:14408, Dark 12018:16979, 4:25 PM), the alternate branch: Map · Capitol Hill with
 * the Pickup pin; "No drivers nearby · Every Standard driver near Capitol Hill is busy right now. You haven’t been charged."; Comfort
 * $46.90 (picked); "Request Comfort" and "Try Standard again" search again (→ 09), Close goes back to 01. Reached by long-pressing 06's
 * "Confirm pickup".
 */
export default function NoDrivers() {
  const router = useRouter();
  const promoApplied = useRide((s) => s.promoApplied);
  const retry = (type: RideTypeId) => {
    useRide.getState().setType(type);
    router.replace(rideHref.finding);
  };
  return (
    <MapScreen>
      <PickupMap sheet={sheetHeight.none} leading="close" onLeading={() => router.dismissTo(rideHref.options)} />
      <MapSheet height={sheetHeight.none} gap={14}>
        <TileIcon icon="car-profile" size={56} />
        <View style={styles.header}>
          <Txt variant="titleM" accessibilityRole="header">
            {noDrivers.title}
          </Txt>
          <Txt variant="bodyM" tone="secondary">
            {noDrivers.body}
          </Txt>
        </View>
        <RideOptionRow type="comfort" state="selected" seats={rideOptions.comfort.seats} eta={rideEta('comfort')} price={usd(ridePrice('comfort', promoApplied))} />
        <View style={styles.actions}>
          <Button label={noDrivers.request} block onPress={() => retry('comfort')} />
          <Button label={noDrivers.retry} variant="ghost" block onPress={() => retry('standard')} />
        </View>
      </MapSheet>
    </MapScreen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 6 },
  actions: { gap: 4 },
});

import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, DriverStepTracker, FocusStatusBar, MapMarker, MapPin, osm } from '@/components';
import { arrived, tripHref } from '@/data/driving';
import { DriverPuck, MapSheet, SheetText } from '@/features/drive';
import { IconNote, RiderRow, TripMap, useTripStep } from '@/features/driving';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Driving 03 Arrived at pickup (`/driver/trip/arrived`; Figma Light 18091:27751, Dark 18097:705, 4:28 PM): Map · Capitol Hill
 * 85pt up, the Pickup pin and Elena's 36pt disc just west of it on E Pine St, facing east, and the sheet: the Step Tracker at Pick up,
 * "ARRIVED · 4:28 PM", "Waiting for Maya", free waiting until 4:30 PM, Maya's row, the bags note and Enter PIN to start (`lock`; → 04 Enter
 * PIN).
 */
export default function Arrived() {
  const router = useRouter();
  const { isDark } = useTheme();
  useTripStep('arrived');
  return (
    <View style={styles.fill}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <TripMap area="capitolHill" top={-85}>
        <MapMarker at={osm.capitolHill.places.pickup} anchor="bottom">
          <MapPin kind="pickup" />
        </MapMarker>
        <MapMarker at={arrived.car.at}>
          <DriverPuck heading={arrived.car.heading} size={36} />
        </MapMarker>
      </TripMap>
      <MapSheet>
        <DriverStepTracker step={2} />
        <SheetText kicker={arrived.kicker} title={arrived.title} body={arrived.body} />
        <RiderRow onMessage={() => router.push(tripHref.chat)} />
        <IconNote>{arrived.note}</IconNote>
        <Button label={arrived.button} leadingIcon="lock" block onPress={() => router.push(tripHref.pin)} />
      </MapSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { DriverStepTracker, elenaAt, FocusStatusBar, MapMarker, MapPin, osm, SwipeButton } from '@/components';
import { toPickup, tripHref, UNDER_ROUTE } from '@/data/driving';
import { DriverPuck, MapSheet, SheetText } from '@/features/drive';
import { NavBanner, RiderRow, TripMap, useTripStep } from '@/features/driving';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Driving 02 To pickup (`/driver/trip/to-pickup`; Figma Light 18091:23297, Dark 18097:599, 4:26 PM): Map · Capitol Hill 77pt up
 * with Elena's route (Madison St → Broadway → E Pine St) and her disc on Broadway heading north, the banner "0.2 mi · Turn right onto E
 * Pine St", and the sheet: "2 min · 0.3 mi", "Picking up Maya at 11th Ave & E Pine St", the Step Tracker at To pickup, Maya's row (Message
 * → 10 Chat) and "Arrived at pickup" (Swipe Button → 03 Arrived at pickup).
 */
export default function ToPickup() {
  const router = useRouter();
  const { isDark } = useTheme();
  useTripStep('toPickup');
  const car = elenaAt['4:26'];
  return (
    <View style={styles.fill}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <TripMap area="capitolHill" top={-77} route={{ id: 'elena', points: false }} hideLabels={UNDER_ROUTE}>
        <MapMarker at={osm.capitolHill.places.pickup} anchor="bottom">
          <MapPin kind="pickup" />
        </MapMarker>
        <MapMarker at={car}>
          <DriverPuck heading={car[2]} />
        </MapMarker>
      </TripMap>
      <NavBanner step={toPickup.nav} />
      <MapSheet>
        <SheetText title={toPickup.title} body={toPickup.body} />
        <DriverStepTracker step={1} />
        <RiderRow onMessage={() => router.push(tripHref.chat)} />
        <SwipeButton
          label={toPickup.swipe}
          onConfirm={() => {
            useShift.getState().setStep('arrived');
            router.replace(tripHref.arrived);
          }}
        />
      </MapSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

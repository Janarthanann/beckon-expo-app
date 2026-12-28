import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DriverStepTracker, FocusStatusBar, MapMarker, MapPin, osm, tripAt } from '@/components';
import { onTrip, tripHref } from '@/data/driving';
import { DriverPuck, MapSheet, SheetText } from '@/features/drive';
import { NavBanner, RiderRow, TripClose, TripMap, useTripStep } from '@/features/driving';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/** VoiceOver's hint on the banner and the map, the screen's way on (it has no button: the car drives on). */
const NEXT_HINT = 'Drives on to the Departures lane';

/**
 * Driver · Driving 05 On trip to SEA (`/driver/trip/on-trip`; Figma Light 18092:15231, Dark 18097:911, 4:41 PM): Map · Capitol Hill → SEA
 * with Route · Pickup → SEA at "4:41 · 6.9 mi left" (the driven part grey), the SEA Departures pin with its "4:54 PM" pill and Elena's disc
 * on I-5 heading south-south-east; the banner "3.8 mi · Take the exit for SR 518 W", and the sheet: "13 min · 6.9 mi", "Arrive 4:54 PM at SEA
 * · Departures, Upper Drive · via I-5 S", the Step Tracker at Drop off and Maya's row. Tapping the banner or the map drives on to 06.
 *
 * Opened from the driver Live Activity (Driver extras 01, `?from=live`) it adds a close under the banner (no Figma frame): back to Drive,
 * with the shift as it was before the preview opened the trip.
 */
export default function OnTrip() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { from } = useLocalSearchParams<{ from?: string }>();
  // The shift before this screen marks the trip (its first render runs before `useTripStep`'s effect): the close puts it back.
  const [before] = useState(() => {
    const { status, step, tripDone, inQueue, passed } = useShift.getState();
    return { status, step, tripDone, inQueue, passed };
  });
  useTripStep('onTrip');
  const close = () => {
    useShift.setState(before);
    router.dismissTo(tripHref.drive);
  };
  const next = () => {
    useShift.getState().setStep('departures');
    router.replace(tripHref.departures);
  };
  const car = tripAt['4:41'];
  return (
    <View style={styles.fill}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <TripMap area="toSea" route={{ id: 'toSea', points: false, progress: 'driven' }} onPress={next} pressHint={NEXT_HINT}>
        <MapMarker at={osm.toSea.places.seaDepartures} anchor="bottom">
          <MapPin kind="destination" />
        </MapMarker>
        <MapMarker at={ETA_AT}>
          <MapPin kind="eta" label={onTrip.eta} />
        </MapMarker>
        <MapMarker at={car}>
          <DriverPuck heading={car[2]} />
        </MapMarker>
      </TripMap>
      <NavBanner step={onTrip.nav} onPress={next} hint={NEXT_HINT} />
      {from === 'live' ? <TripClose onPress={close} /> : null}
      <MapSheet>
        <SheetText title={onTrip.title} body={onTrip.body} />
        <DriverStepTracker step={3} />
        <RiderRow onMessage={() => router.push(tripHref.chat)} />
      </MapSheet>
    </View>
  );
}

/** Figma: the "4:54 PM" pill right of the Departures pin (centre 247, 441). */
const ETA_AT = [247, 441] as const;

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

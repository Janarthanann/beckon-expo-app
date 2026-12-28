import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { DriverStepTracker, FocusStatusBar, MapMarker, MapPin, osm } from '@/components';
import { departures, tripHref } from '@/data/driving';
import { AiLine, DriverPuck, MapSheet, SheetText } from '@/features/drive';
import { NavBanner, TripMap, useTripStep } from '@/features/driving';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/** VoiceOver's hint on the banner and the map, the screen's way on (it has no button). */
const NEXT_HINT = 'Drives on to the drop-off';

/**
 * Driver · Driving 06 Departures lane (`/driver/trip/departures`; Figma Light 18092:15319, Dark 18097:995, 4:52 PM): Map · SEA
 * Departures with Route · SEA last mile, the drop-off pin and Elena's disc on the ramp heading south-west; the banner "200 ft · Keep left
 * for Departures, Upper Drive", and the sheet: "2 min · 0.3 mi", "Drop off at SEA · Departures, Upper Drive", the Ask Beckon line about the
 * busy curb and the Step Tracker at Drop off. Tapping the banner or the map drives on to 07.
 */
export default function DeparturesLane() {
  const router = useRouter();
  const { isDark } = useTheme();
  useTripStep('departures');
  const next = () => {
    useShift.getState().setStep('dropOff');
    router.replace(tripHref.dropOff);
  };
  return (
    <View style={styles.fill}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <TripMap area="seaDepartures" route={{ id: 'lastMile', points: false }} onPress={next} pressHint={NEXT_HINT}>
        <MapMarker at={osm.seaDepartures.places.dropoff} anchor="bottom">
          <MapPin kind="destination" />
        </MapMarker>
        <MapMarker at={departures.car.at}>
          <DriverPuck heading={departures.car.heading} />
        </MapMarker>
      </TripMap>
      <NavBanner step={departures.nav} onPress={next} hint={NEXT_HINT} />
      <MapSheet>
        <SheetText title={departures.title} body={departures.body} />
        <AiLine>{departures.line}</AiLine>
        <DriverStepTracker step={3} />
      </MapSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

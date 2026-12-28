import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { DriverStepTracker, FocusStatusBar, MapMarker, SwipeButton } from '@/components';
import { dropOff, tripHref } from '@/data/driving';
import { DriverPuck, MapSheet, SheetText, StatRow } from '@/features/drive';
import { IconNote, TripMap, useTripStep } from '@/features/driving';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Driving 07 Drop-off (`/driver/trip/drop-off`; Figma Light 18093:21736, Dark 18097:1059, 4:54 PM): Map · SEA Departures with the
 * last mile and Elena's disc at the Departures curb, and the sheet: the Step Tracker at Drop off, "ARRIVED · 4:54 PM", "Drop off Maya",
 * "SEA · Departures, Upper Drive", the bags note, 26 min · 14.6 mi · $29.10 and "Swipe to end trip" (→ 08 Trip complete: today becomes
 * $219.10 · 10 trips).
 */
export default function DropOff() {
  const router = useRouter();
  const { isDark } = useTheme();
  useTripStep('dropOff');
  return (
    <View style={styles.fill}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <TripMap area="seaDepartures" route={{ id: 'lastMile', points: false }}>
        <MapMarker at={dropOff.car.at}>
          <DriverPuck heading={dropOff.car.heading} />
        </MapMarker>
      </TripMap>
      <MapSheet>
        <DriverStepTracker step={3} />
        <SheetText kicker={dropOff.kicker} title={dropOff.title} body={dropOff.body} />
        <IconNote>{dropOff.note}</IconNote>
        <StatRow items={dropOff.stats} />
        <SwipeButton
          label={dropOff.swipe}
          onConfirm={() => {
            useShift.getState().completeTrip();
            router.replace(tripHref.complete);
          }}
        />
      </MapSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

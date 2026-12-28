import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DriverRequestCard, elenaAt, FocusStatusBar, MapAttribution, MapMarker, MapPin, osm } from '@/components';
import { request, tripHref, UNDER_ROUTE } from '@/data/driving';
import { images } from '@/data/images';
import { DriverPuck, DriveTopBar } from '@/features/drive';
import { TripMap, useTripStep } from '@/features/driving';
import { useShift } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/** Figma: Map · Capitol Hill (with Route · Elena → pickup) sits 160pt up; the card's bottom is 25pt above the screen's. */
const MAP_TOP = -160;
const CARD_BOTTOM = 25;

/**
 * Driver · Driving 01 New request (`/driver/trip`; Figma Light 18091:23200, Dark 18097:504, 4:25 PM). It comes in on Drive once Elena is
 * online (Drive pushes it with a fade and the request haptic). Elena's route to the pickup on Map · Capitol Hill (the Pickup pin, the "4 min"
 * pill on Broadway, her 36pt disc heading north-east), her photo and the Online pill, and the Driver Request Card: Standard · New request,
 * $29.10, 4 min · 0.5 mi away, Capitol Hill · 11th Ave & E Pine St → SEA · Departures, Maya ★ 4.9 · 2 bags. The ring counts the 15 seconds
 * down; at 0 the request passes, as Decline does (back to Drive, online; it comes in again after going offline and online). Accept → 02
 * To pickup. `?hold=1` holds the ring at Figma's 12.
 */
export default function NewRequest() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { hold } = useLocalSearchParams<{ hold?: string }>();
  const [left, setLeft] = useState<number>(hold ? request.figmaSeconds : request.seconds);
  useTripStep('request');

  // Back to Drive, still online (a link into the tab from a pushed screen: `dismissTo`, never a push).
  const decline = () => {
    useShift.getState().passRequest();
    router.dismissTo(tripHref.drive);
  };

  // The 15-second ring, a second at a time; when it runs out the request passes.
  useEffect(() => {
    if (hold) return;
    if (left <= 0) {
      useShift.getState().passRequest();
      router.dismissTo(tripHref.drive);
      return;
    }
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, hold, router]);

  const car = elenaAt['4:25'];
  return (
    <View style={styles.fill}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <TripMap area="capitolHill" top={MAP_TOP} route={{ id: 'elena', points: false }} hideLabels={UNDER_ROUTE}>
        <MapMarker at={osm.capitolHill.places.pickup} anchor="bottom">
          <MapPin kind="pickup" />
        </MapMarker>
        <MapMarker at={request.eta.at}>
          <MapPin kind="eta" label={request.eta.label} />
        </MapMarker>
        <MapMarker at={car}>
          <DriverPuck heading={car[2]} size={36} />
        </MapMarker>
      </TripMap>
      <DriveTopBar status="online" earned={null} />
      <View style={styles.card}>
        <View style={styles.credit}>
          <MapAttribution />
        </View>
        <DriverRequestCard
          kicker={request.kicker}
          fare={request.fare}
          details={request.details}
          pickup={request.pickup}
          dropoff={request.dropoff}
          rider={{ name: request.rider.name, detail: request.rider.detail, photo: images.avatarMaya }}
          seconds={Math.max(0, left)}
          total={request.seconds}
          onDecline={decline}
          onAccept={() => {
            useShift.getState().setStep('toPickup');
            router.replace(tripHref.toPickup);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: { position: 'absolute', left: 20, right: 20, bottom: CARD_BOTTOM, gap: 6 },
  credit: { alignSelf: 'flex-end' },
});

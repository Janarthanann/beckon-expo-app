import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, RIDE_NAMES, TripRouteCard } from '@/components';
import { finding, payMethods, rideHref, rideMap, ridePrice, sheetHeight } from '@/data/ride';
import { MapScreen, MapSheet, PickupMap, RideSummary, SearchBar, SheetTitle } from '@/features/ride';
import { haptics } from '@/motion/haptics';
import { useLive } from '@/store/useLive';
import { useRide } from '@/store/useRide';

/**
 * Request a ride · 09 Finding your driver (Figma Light 12018:14330, Dark 12018:16922, 4:25 PM): Map · Capitol Hill with the search rings
 * round the pickup, three cars (one is Elena, on First Hill); "Finding your driver · Standard · usually under a minute right now", the
 * search bar, the trip (pickup 4:28 PM → SEA · Departures, Upper Drive, 4:54 PM), "Standard · $38.20 · Card •• 4417 · Personal" and
 * "Cancel request" (back to 01).
 *
 * The search runs ~3 s, then Elena accepts (4:25): the Live Bar shows Driver on the way (→ Your ride 02) and Your ride 01 Driver assigned
 * opens over Home. `?outcome=none` (long-press Confirm pickup) ends on 10 No drivers nearby; `?hold=1` stays on Figma's 35%.
 */
export default function Finding() {
  const router = useRouter();
  const { hold, outcome } = useLocalSearchParams<{ hold?: string; outcome?: string }>();
  const held = hold === '1';
  const type = useRide((s) => s.type);
  const promoApplied = useRide((s) => s.promoApplied);
  const method = payMethods[useRide((s) => s.method)];
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => {
      if (outcome === 'none') {
        router.replace(rideHref.none);
        return;
      }
      haptics.success();
      useLive.getState().setLive('driverOnTheWay', rideHref.tripArriving);
      router.dismissTo(rideHref.home);
      router.push(rideHref.trip);
    }, finding.searchMs);
    return () => clearTimeout(timer);
  }, [held, outcome, router]);
  return (
    <MapScreen>
      <PickupMap sheet={sheetHeight.finding} cars={[rideMap.carPike, rideMap.carBroadway, rideMap.carElena]} rings leading={null} />
      <MapSheet height={sheetHeight.finding} gap={14}>
        <SheetTitle title={finding.title} detail={finding.detail(RIDE_NAMES[type])} />
        <SearchBar hold={held} duration={finding.searchMs} />
        <TripRouteCard pickup={finding.pickup} destination={finding.destination} />
        <RideSummary type={type} title={finding.summary(RIDE_NAMES[type], ridePrice(type, promoApplied))} detail={`${method.title} · ${method.profile}`} />
        <Button label={finding.cancel} variant="secondary" block onPress={() => router.dismissTo(rideHref.options)} />
      </MapSheet>
    </MapScreen>
  );
}

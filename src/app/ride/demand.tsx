import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Alert, Button, DialogOverlay } from '@/components';
import { demand, rideHref, ridePrice } from '@/data/ride';
import { useCloseThen } from '@/features/ride';
import { useRide } from '@/store/useRide';

/**
 * Request a ride · 05 Higher demand notice (Figma Light 12017:14562, Dark 12018:16685, 4:24 PM), an alert over the ride screen: "It’s busy
 * right now", fares a little higher, the price locked on confirm; "Continue · $38.20" → 06 Confirm pickup, "Not now" closes it. While it's
 * up, 01 lifts its map credit above it (as Figma 05).
 */
export default function Demand() {
  const router = useRouter();
  const closeThen = useCloseThen();
  const type = useRide((s) => s.type);
  const promoApplied = useRide((s) => s.promoApplied);
  useEffect(() => {
    useRide.getState().setNotice(true);
    return () => useRide.getState().setNotice(false);
  }, []);
  return (
    <DialogOverlay onDismiss={() => router.back()}>
      <Alert title={demand.title} message={demand.message}>
        <Button label={demand.continue(ridePrice(type, promoApplied))} block onPress={() => closeThen(rideHref.pickup)} />
        <Button label={demand.notNow} variant="ghost" block onPress={() => router.back()} />
      </Alert>
    </DialogOverlay>
  );
}

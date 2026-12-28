import { useRouter } from 'expo-router';
import { Button } from '@/components';
import { confirmPickup, rideHref, rideMap, sheetHeight } from '@/data/ride';
import { MapScreen, MapSheet, PickupMap, PickupSpot, SheetTitle } from '@/features/ride';
import { haptics } from '@/motion/haptics';

/**
 * Request a ride · 06 Confirm pickup (Figma Light 12017:14632, Dark 12018:16734, 4:24 PM): Map · Capitol Hill with the Pickup pin on 11th
 * Ave & E Pine St, Maya's blue dot and a car on E Pike St, the lifted locate button; "Confirm your pickup · Drag the map to move the pin",
 * the pickup card (Edit → Home 04 Move the pickup pin) and "Confirm pickup" → 09 Finding your driver. Long-press "Confirm pickup" for the
 * alternate branch: the search comes back empty (10 No drivers nearby).
 */
export default function ConfirmPickup() {
  const router = useRouter();
  return (
    <MapScreen>
      <PickupMap sheet={sheetHeight.pickup} you cars={[rideMap.carPike]} locate />
      <MapSheet height={sheetHeight.pickup} gap={14}>
        <SheetTitle title={confirmPickup.title} detail={confirmPickup.detail} />
        <PickupSpot onEdit={() => router.push(rideHref.movePickup)} />
        <Button
          label={confirmPickup.button}
          block
          onPress={() => {
            haptics.start();
            router.push(rideHref.finding);
          }}
          onLongPress={() => {
            haptics.start();
            router.push(rideHref.findingNone);
          }}
        />
      </MapSheet>
    </MapScreen>
  );
}

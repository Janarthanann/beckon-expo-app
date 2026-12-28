import { useRouter } from 'expo-router';
import { Button, Txt } from '@/components';
import { tripHref, tripSteps } from '@/data/trip';
import { SheetHeader, TripProgressRow, TripStepScreen } from '@/features/trip';

/**
 * Your ride · 06 Arrived at SEA (Figma Light 12018:19783, Dark 12020:13359; 4:54 PM): the car at the Departures curb ("Drop-off · 4:54
 * PM"); the sheet's "You’ve arrived", the full Trip Progress (14.6 mi · 26 min trip), the back-seat reminder and "Rate your ride". The
 * Live Bar clears here.
 */
export default function Arrived() {
  const router = useRouter();
  const step = tripSteps.arrived;
  return (
    <TripStepScreen step="arrived" eta={step.eta} safety="label">
      <SheetHeader title={step.title} subtitle={step.subtitle} />
      <TripProgressRow step="arrived" state="arrived" progress={step.progress} />
      <Txt variant="bodyM" tone="secondary">
        {step.note}
      </Txt>
      <Button label={step.rate} block onPress={() => router.replace(tripHref.rate)} />
    </TripStepScreen>
  );
}

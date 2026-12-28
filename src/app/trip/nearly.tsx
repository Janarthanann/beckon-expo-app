import { tripSteps } from '@/data/trip';
import { BagsCard, SheetHeader, TripProgressRow, TripStepScreen } from '@/features/trip';

/**
 * Your ride · 05 Nearly there (Figma Light 12018:17421, Dark 12020:13264; 4:52 PM): Map · SEA Departures with the last mile, the car on
 * the ramp ("2 min") and the drop-off pin; the sheet's "Nearly there", Trip Progress (2 min · 0.4 mi left, 95%) and the bag note.
 */
export default function NearlyThere() {
  const step = tripSteps.nearly;
  return (
    <TripStepScreen step="nearly" eta={step.eta} safety="label">
      <SheetHeader title={step.title} subtitle={step.subtitle} />
      <TripProgressRow step="nearly" state="onTrip" progress={step.progress} />
      <BagsCard text={step.bags} />
    </TripStepScreen>
  );
}

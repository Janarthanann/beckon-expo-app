import { tripSteps } from '@/data/trip';
import { ElenaRow, ShareCard, TripProgressRow, TripStepScreen } from '@/features/trip';

/**
 * Your ride · 04 On trip (map) (Figma Light 12018:19694, Dark 12020:13201; 4:41 PM): Map · Capitol Hill → SEA with the route driven so far
 * in grey, the car on I-5 and the "4:54 PM" pill at Departures; the sheet's Trip Progress (13 min · 6.9 mi left, 55%), Elena's row with
 * Message and Call, and the trip shared with Jordan.
 */
export default function OnTrip() {
  const step = tripSteps.onTrip;
  return (
    <TripStepScreen step="onTrip" eta={step.eta} safety="label">
      <TripProgressRow step="onTrip" state="onTrip" progress={step.progress} />
      <ElenaRow subtitle={step.driver} actions />
      <ShareCard sharing />
    </TripStepScreen>
  );
}

import { tripSteps } from '@/data/trip';
import { ElenaCard, RidePin, ShareCard, SheetHeader, TripStepScreen } from '@/features/trip';

/**
 * Your ride · 03 Elena is here (PIN) (Figma Light 12018:17237, Dark 12020:13156; 4:28 PM): her car on E Pine St just past the corner;
 * the sheet has "Elena is here", the ride PIN 2814 (tap it once she's entered it: the trip starts and the Live Bar turns to On trip),
 * her Driver Card and Share trip status.
 */
export default function ElenaIsHere() {
  const step = tripSteps.here;
  return (
    <TripStepScreen step="here">
      <SheetHeader title={step.title} subtitle={step.subtitle} />
      <RidePin />
      <ElenaCard />
      <ShareCard />
    </TripStepScreen>
  );
}

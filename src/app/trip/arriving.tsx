import { tripSteps } from '@/data/trip';
import { ElenaCard, ShareCard, TripProgressRow, TripStepScreen } from '@/features/trip';

/**
 * Your ride · 02 Driver arriving (map) (Figma Light 12018:967, Dark 12020:13106; 4:27 PM): Elena on Broadway, 1 min · 0.2 mi away, the
 * pickup callout over 11th Ave & E Pine St; the sheet's Trip Progress (pickup at 4:28 PM, 85%), her Driver Card and Share trip status.
 */
export default function DriverArriving() {
  const step = tripSteps.arriving;
  return (
    <TripStepScreen step="arriving" eta={step.eta}>
      <TripProgressRow step="arriving" state="arriving" progress={step.progress} />
      <ElenaCard />
      <ShareCard />
    </TripStepScreen>
  );
}

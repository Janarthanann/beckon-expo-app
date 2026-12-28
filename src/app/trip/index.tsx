import { TripRouteCard } from '@/components';
import { tripRoute, tripSteps } from '@/data/trip';
import { ElenaCard, SheetHeader, TripStepScreen } from '@/features/trip';

/**
 * Your ride · 01 Driver assigned (Figma Light 12018:868, Dark 12020:13052; 4:25 PM): Elena accepted, 4 min · 0.5 mi away. The map (Map ·
 * Capitol Hill at y −200) draws her route from First Hill with her car and the "4 min" pill, Maya's dot on E Pine St and the bare pickup
 * pin; the sheet has "Elena is on her way", her Driver Card and the trip to SEA Departures. Tap the map to follow her.
 */
export default function DriverAssigned() {
  const step = tripSteps.assigned;
  return (
    <TripStepScreen step="assigned" eta={step.eta}>
      <SheetHeader title={step.title} subtitle={step.subtitle} />
      <ElenaCard />
      <TripRouteCard pickup={tripRoute.pickup} destination={tripRoute.destination} />
    </TripStepScreen>
  );
}

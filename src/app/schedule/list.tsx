import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { listOrder, scheduleHref, type ScheduledRideId } from '@/data/schedule';
import { ScheduledRidesView } from '@/features/schedule';

/**
 * Schedule & share · 02 Scheduled rides (Figma Light 12017:13114, Dark 12018:15324; 12:44 PM): her usual Monday ride (Mon, Nov 23,
 * 8:40 AM) and the return trip (Sun, Nov 29, 3:15 PM). Change opens Change ride (10; the return trip's opens Schedule a ride), Cancel
 * ride the cancel alert (11), "Schedule a ride" Schedule a ride (01). Once the Monday ride is cancelled it drops out.
 * `?monday=nov30` is the list after Ask Beckon books Mon, Nov 30 (12:50): the return trip and Nov 30, as Activity's Upcoming shows them.
 * Presentation: card.
 */
export default function ScheduledRides() {
  const router = useRouter();
  const { monday } = useLocalSearchParams<{ monday?: string }>();
  const ids = monday === 'nov30' ? listOrder.afterAsk : listOrder.before;
  const change = (id: ScheduledRideId) =>
    router.push(id === 'return' ? scheduleHref.schedule : id === 'monday23' ? scheduleHref.change : ({ pathname: '/schedule/change', params: { ride: id } } as Href));
  const cancel = (id: ScheduledRideId) => router.push(id === 'monday23' ? scheduleHref.cancel : ({ pathname: '/schedule/cancel', params: { ride: id } } as Href));
  return <ScheduledRidesView ids={ids} onChange={change} onCancel={cancel} onSchedule={() => router.push(scheduleHref.schedule)} />;
}

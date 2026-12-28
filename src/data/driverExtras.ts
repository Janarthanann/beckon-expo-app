import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { driverDay, today, trip, usd } from './story';

/**
 * Driver extras & Watch (Figma page 18124:4045): the driver's Live Activity on the Lock Screen at 4:41 (Light 18124:4049, Dark
 * 18124:4099) and the three Apple Watch screens (always Dark, 208 × 248): 01 New request (4:25), 02 Navigation (4:26), 03 Earnings
 * (4:57). The index (`/driver/extras`, from Account › Settings › Widgets & Watch) is an app addition.
 */

export const extrasLinks = {
  index: '/driver/extras' as Href,
  liveActivity: '/driver/extras/live-activity' as Href,
  watch: (screen: 1 | 2 | 3) => `/driver/extras/watch?screen=${screen}` as Href,
  /**
   * Tapping the Live Activity opens the trip it shows (Driving 05 On trip to SEA, 4:41). `from=live` gives that screen a close back to
   * Drive (the trip's steps can't be swiped back).
   */
  onTrip: '/driver/trip/on-trip?from=live' as Href,
};

/** The Lock Screen at 4:41: on the way to SEA, 13 min · 6.9 mi left, drop-off at 4:54 PM. */
export const liveActivity = {
  date: today.date,
  time: '4:41',
  app: 'Beckon Driver · Standard',
  fare: usd(driverDay.request.fare),
  eta: trip.onTrip.arrive,
  line: 'Drop off Maya · SEA Departures',
  minutes: '13',
  /** Figma's bar: 178.5 of 337 (the car at 53%). */
  progress: 178.5 / 337,
  left: '6.9 mi left',
  place: 'Upper Drive',
};

/** "0.2 mi · Turn right onto E Pine St" → the distance and the turn. */
const [distance, turn] = driverDay.navigation['4:26'].turn.split(' · ');
/** "+$35.10 · Maya to SEA · $6.00 tip" → the pay and the rest. */
const cut = driverDay.watch.last.indexOf(' · ');
const lastPay = driverDay.watch.last.slice(0, cut);
const lastTrip = driverDay.watch.last.slice(cut + 3);

/** The Watch screens, in order (`?screen=1|2|3`). */
export const watch = {
  app: 'Beckon Driver',
  request: {
    label: 'New request',
    time: '4:25',
    kicker: driverDay.request.kicker,
    seconds: '12 s',
    fare: usd(driverDay.request.fare),
    details: driverDay.request.details,
    route: `Capitol Hill → SEA · ${trip.duration}`,
    accept: 'Accept',
  },
  navigation: { label: 'Navigation', time: '4:26', distance, turn, pickup: 'Pick up Maya · 2 min', place: trip.from.name },
  earnings: {
    label: 'Earnings',
    time: '4:57',
    kicker: 'TODAY',
    amount: usd(driverDay.after.total),
    details: `${driverDay.after.trips} trips · SEA queue ${driverDay.queue.place}`,
    last: lastPay,
    lastDetail: lastTrip,
  },
};

/** The index (an app addition): each preview with its story time. */
export const extrasIndex = {
  title: 'Widgets & Watch',
  lockScreen: {
    title: 'LOCK SCREEN',
    rows: [{ key: 'live', icon: 'device-mobile' as IconName, title: 'Live Activity', detail: `${liveActivity.line} · 4:41 PM`, href: extrasLinks.liveActivity }],
  },
  watch: {
    title: 'APPLE WATCH',
    rows: [
      { key: 'request', icon: 'car' as IconName, title: watch.request.label, detail: `${watch.request.fare} · Capitol Hill → SEA · 4:25 PM`, href: extrasLinks.watch(1) },
      { key: 'navigation', icon: 'arrow-bend-up-right' as IconName, title: watch.navigation.label, detail: `${watch.navigation.turn} · 4:26 PM`, href: extrasLinks.watch(2) },
      { key: 'earnings', icon: 'chart-bar' as IconName, title: watch.earnings.label, detail: `${watch.earnings.amount} today · SEA queue ${driverDay.queue.place} · 4:57 PM`, href: extrasLinks.watch(3) },
    ],
  },
  note: 'Previews drawn in the app. Shipping them needs a development build with a widget extension (the Live Activity) and a watchOS target (the Watch).',
};

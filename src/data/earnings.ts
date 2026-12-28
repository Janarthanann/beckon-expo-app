import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { elena } from './profile';
import { driverByHour, driverDay, driverRatings, driverTrips, driverWeek, payouts, today, trip, usd, type PersonId } from './story';

/**
 * Driver · Earnings & account (Figma page 18054:26; Light 18093:33943, Dark 18093:33944) and the driver Inbox tab (an app addition):
 * Elena's Friday after the SEA trip, as the screens show it. Built on `story.ts` (the shift, the trips, the week, payouts, ratings) and
 * `profile.ts` (Elena). The Figma screens are the final source for copy.
 */

/**
 * The links. Some open other flows' screens: Getting started's Vehicle, Documents and Payouts (Account's rows), Driving's chat with Maya
 * (the Inbox) and the Drive tab (Leave queue).
 */
export const earningsLinks = {
  today: '/driver/earnings' as Href,
  week: '/driver/earnings?range=week' as Href,
  trip: '/driver/earnings/trip' as Href,
  cashOut: '/driver/earnings/cash-out' as Href,
  ratings: '/driver/earnings/ratings' as Href,
  queue: '/driver/earnings/queue' as Href,
  account: '/driver/account' as Href,
  settings: '/driver/account/settings' as Href,
  vehicle: '/driver/start/vehicle' as Href,
  documents: '/driver/start/documents' as Href,
  payouts: '/driver/start/payouts' as Href,
  chat: '/driver/trip/chat' as Href,
  drive: '/driver/drive' as Href,
  extras: '/driver/extras' as Href,
};

/** Each screen's story time (Figma status bars), Fri, Nov 20: the SEA queue at 4:57, then Today 4:58 → Settings 5:04. */
export const earningsTimes = {
  queue: '4:57 PM',
  today: '4:58 PM',
  week: '4:59 PM',
  trip: '5:00 PM',
  cashOut: '5:01 PM',
  ratings: '5:02 PM',
  account: '5:03 PM',
  settings: '5:04 PM',
} as const;

/** "10 AM" → "10a", "12 PM" → "12p" (the chart's labels). */
const short = (hour: string) => hour.replace(' AM', 'a').replace(' PM', 'p');

/** A chart bar: its label and amount; `current` is today / this hour (`chart/brand`), `off` a day with no driving (a 4pt `chart/track` stub). */
export type EarningsBar = { label: string; amount: number; current?: boolean; off?: boolean };

/** One earnings range (the segmented control's Today and Week): the hero, the chart card. */
export type EarningsRange = { amount: number; detail: string; chart: { title: string; best: string; bars: EarningsBar[] } };

const bestHour = driverByHour.reduce((a, b) => (b.total > a.total ? b : a));
const bestDay = driverWeek.days.reduce((a, b) => (b.total > a.total ? b : a));

/** The segmented control: Today (01) · Week (02) · Month (not designed: it answers the tap and stays). */
export const ranges = ['Today', 'Week', 'Month'] as const;

/** 01 Today (4:58 PM): $219.10 · 10 trips · 5 h 51 m online, by hour (best 12 PM), the SEA trip's hour now. */
export const todayRange: EarningsRange = {
  amount: driverDay.after.total,
  detail: `${driverDay.after.trips} trips · ${driverDay.after.online} online`,
  chart: {
    title: 'By hour',
    best: `Best: ${bestHour.hour} · ${usd(bestHour.total)}`,
    bars: driverByHour.map((h, i) => ({ label: short(h.hour), amount: h.total, current: i === driverByHour.length - 1 })),
  },
};

/** 02 This week (4:59 PM): $866.05 · 43 trips since Mon, Nov 16, by day (Wed off; Sat and Sun still ahead), best Thu. */
export const weekRange: EarningsRange = {
  amount: driverWeek.total,
  detail: `${driverWeek.trips} trips · Mon, Nov 16 – today`,
  chart: {
    title: 'By day',
    best: `Best: ${bestDay.day} · ${usd(bestDay.total)}`,
    bars: [
      ...driverWeek.days.map((d) => ({ label: d.day, amount: d.total, off: 'off' in d && d.off, current: d.day === 'Fri' })),
      { label: 'Sat', amount: 0, off: true },
      { label: 'Sun', amount: 0, off: true },
    ],
  },
};

/** A row in Today's trip list. Only the SEA trip has a designed detail screen (03); the others answer the tap. */
export type EarningsTrip = { id: string; title: string; detail: string; pay: number; rider?: PersonId; href?: Href };

/** Today's trips, newest first: the SEA trip (Maya, $29.10 + $6.00 tip), then the nine earlier ones. Figma shows three; "See all 10". */
export const todayTrips: EarningsTrip[] = [
  {
    id: 'sea',
    title: 'Capitol Hill → SEA · Departures',
    detail: `${trip.times.pickedUp} · Standard · incl. ${usd(trip.tip)} tip`,
    pay: driverDay.tripPay.total,
    rider: 'maya',
    href: earningsLinks.trip,
  },
  ...[...driverTrips].reverse().map((t) => ({
    id: t.at,
    title: `${t.from} → ${t.to}`,
    detail: `${t.at} · Standard${t.tip ? ` · incl. ${usd(t.tip)} tip` : ''}`,
    pay: t.pay,
    rider: t.rider,
  })),
];

/** How many trips Today shows before "See all 10". */
export const TRIPS_SHOWN = 3;

/** 02's breakdown and payout card. */
export const weekBreakdown = {
  lines: [
    { label: `Fares · ${driverWeek.trips} trips`, value: usd(driverWeek.fares) },
    { label: 'Tips', value: usd(driverWeek.tips) },
  ],
  total: { label: 'This week', value: usd(driverWeek.total) },
  payout: { title: `Payout ${payouts.next}`, detail: `To ${payouts.account}`, action: 'Cash out' },
};

/** 03 Trip detail (5:00 PM): the SEA trip, as Elena's earnings see it. */
export const tripDetail = {
  kicker: 'FRI, NOV 20 · STANDARD',
  stops: [
    { time: trip.times.pickedUp, place: trip.from.name },
    { time: trip.times.dropOff, place: 'SEA · Departures, Upper Drive' },
  ],
  distance: `${trip.distance} · ${trip.duration}`,
  rider: { name: 'Maya', note: 'Rated you 5 stars' },
  lines: [
    { label: `Fare · ${trip.duration} · ${trip.distance}`, value: usd(driverDay.tripPay.fare) },
    { label: 'Tip from Maya', value: usd(driverDay.tripPay.tip) },
  ],
  total: { label: 'You earned', value: usd(driverDay.tripPay.total) },
  split: `Maya paid ${usd(trip.charged)}: your ${usd(trip.split.driver)}, the ${usd(trip.split.airportFee)} airport fee, the ${usd(trip.split.bookingFee)} booking fee and Beckon’s ${usd(trip.split.serviceFee)} service fee.`,
  steps: [
    { title: 'Accepted', detail: '15-second request · 0.5 mi away', time: trip.times.accepted },
    { title: 'Picked up', detail: `PIN ${trip.pin} · ${trip.bags} bags`, time: trip.times.pickedUp },
    { title: 'Dropped off', detail: 'SEA · Departures', time: trip.times.dropOff },
  ],
};

/** 04 Cash out (5:01 PM): the week's $866.05, less the $0.85 instant fee. */
export const cashOut = {
  kicker: 'AVAILABLE NOW',
  amount: payouts.instantOf,
  detail: `This week, Mon–Fri · ${driverWeek.trips} trips`,
  rows: [
    { icon: 'bank' as IconName, label: 'To', value: payouts.account, chevron: true },
    { icon: 'lightning' as IconName, label: 'Instant fee', value: usd(payouts.instantFee) },
    { icon: 'clock' as IconName, label: 'Arrives', value: 'In a few minutes' },
  ],
  total: { icon: 'currency-dollar' as IconName, label: 'You get', value: usd(payouts.instantGets) },
  note: 'Monday’s payout won’t include what you cash out now.',
  action: `Cash out ${usd(payouts.instantGets)}`,
  /** App addition: the toast once it's sent (then the screen closes). */
  done: `${usd(payouts.instantGets)} is on its way to ${payouts.account}`,
};

/** 05 Ratings & feedback (5:02 PM). */
export const ratings = {
  rating: driverRatings.rating,
  from: 'Your rating from your last 500 rated trips',
  stats: [
    { value: driverRatings.acceptance, label: 'Acceptance' },
    { value: driverRatings.cancellation, label: 'Cancellation' },
    { value: String(driverWeek.trips), label: 'Trips this week' },
  ],
  compliments: driverRatings.compliments.map((c) => `${c.label} · ${c.count}`),
  feedback: [
    { person: 'maya' as PersonId, name: 'Maya', when: 'Today', text: trip.rating.compliments.join(' · ') },
    { person: 'priya' as PersonId, name: 'Priya', when: 'Today', text: 'Spotless car and a calm ride in from the airport.' },
    { person: 'walt' as PersonId, name: 'Walt', when: 'Thu', text: 'Knew a quicker way around the Mercer St traffic.' },
  ],
};

/** 06 Airport queue (4:57 PM): #14 in the SEA queue, about 22 min. */
export const queue = {
  kicker: `SEA AIRPORT QUEUE · JOINED ${driverDay.queue.at}`,
  place: driverDay.queue.place,
  wait: driverDay.queue.wait,
  ai: 'Busy evening at SEA: requests every 1–2 min.',
  rules: [
    { icon: 'map-pin-area' as IconName, title: 'Stay in the SEA driver lot', detail: 'Leaving the lot takes you out of line' },
    { icon: 'arrows-clockwise' as IconName, title: 'Short trip from SEA?', detail: 'Come back within 45 min to keep your spot' },
    { icon: 'power' as IconName, title: 'Stay online', detail: 'Going offline gives up your place' },
  ],
  action: 'Leave queue',
};

/** 07 Account (5:03 PM): Elena after the SEA trip (2,141 lifetime trips). */
export const account = {
  kicker: 'Beckon Driver',
  name: elena.name,
  vehicle: `${elena.vehicle} · ${elena.plate}`,
  stats: [
    { value: elena.rating, label: 'Rating' },
    { value: driverRatings.acceptance, label: 'Acceptance' },
    { value: driverRatings.lifetimeTrips.after.toLocaleString('en-US'), label: 'Trips' },
  ],
  rows: [
    { key: 'ratings', icon: 'star-fill' as IconName, label: 'Ratings & feedback', value: elena.rating, href: earningsLinks.ratings },
    { key: 'vehicle', icon: 'car' as IconName, label: 'Vehicle', value: elena.plate, href: earningsLinks.vehicle },
    { key: 'documents', icon: 'file-text' as IconName, label: 'Documents', value: 'Approved', href: earningsLinks.documents },
    { key: 'payouts', icon: 'bank' as IconName, label: 'Payouts', value: `•• ${elena.payoutAccount.slice(-4)}`, href: earningsLinks.payouts },
    { key: 'zone', icon: 'map-pin-area' as IconName, label: 'Zone', value: elena.zone },
  ],
  more: [
    { key: 'help', icon: 'shield-check' as IconName, label: 'Help & safety' },
    { key: 'settings', icon: 'gear-six' as IconName, label: 'Settings', href: earningsLinks.settings },
  ],
};

/** The Settings switches (08), kept in `useDriverSettings` for the session. */
export type DriverSwitch = 'requestSound' | 'airportRequests' | 'longTrips' | 'avoidTolls';

/** 08 Settings (5:04 PM). "Widgets & Watch" is an app addition: it opens the driver extras (`/driver/extras`). */
export const settings = {
  defaults: { requestSound: true, airportRequests: true, longTrips: false, avoidTolls: false } satisfies Record<DriverSwitch, boolean>,
  requests: {
    title: 'REQUESTS',
    rows: [
      { key: 'requestSound' as DriverSwitch, icon: 'speaker-high' as IconName, label: 'New request sound' },
      { key: 'airportRequests' as DriverSwitch, icon: 'airplane-takeoff' as IconName, label: 'Airport requests' },
      { key: 'longTrips' as DriverSwitch, icon: 'path' as IconName, label: 'Trips over 45 min' },
    ],
  },
  navigation: {
    title: 'NAVIGATION',
    voice: { icon: 'speaker-high' as IconName, label: 'Voice guidance', value: 'On' },
    tolls: { key: 'avoidTolls' as DriverSwitch, icon: 'signpost' as IconName, label: 'Avoid tolls' },
    units: { icon: 'ruler' as IconName, label: 'Units', value: 'Miles' },
  },
  app: {
    title: 'APP',
    appearance: { icon: 'moon' as IconName, label: 'Appearance', values: { system: 'System', light: 'Light', dark: 'Dark' } },
    language: { icon: 'globe-simple' as IconName, label: 'Language', value: 'English' },
    extras: { icon: 'device-mobile' as IconName, label: 'Widgets & Watch', href: earningsLinks.extras },
  },
  signOut: 'Sign out',
};

/**
 * The Inbox tab (an app addition; no Figma screen), at about 4:58 PM: the chat with Maya (Driving 10's last line, 4:55), the SEA queue
 * (4:57) and the week's payout.
 */
export const inbox = {
  kicker: today.date,
  title: 'Inbox',
  messages: {
    title: 'MESSAGES',
    rows: [{ key: 'maya', person: 'maya' as PersonId, title: 'Maya', detail: 'You: Anytime! Have a great flight.', time: '4:55 PM', href: earningsLinks.chat }],
  },
  updates: {
    title: 'UPDATES',
    rows: [
      { key: 'queue', icon: 'airplane-takeoff' as IconName, title: 'SEA queue', detail: `You’re ${driverDay.queue.place} in line · about 22 min`, time: driverDay.queue.at, href: earningsLinks.queue },
      { key: 'payout', icon: 'bank' as IconName, title: 'Payout', detail: `${usd(driverWeek.total)} pays out ${payouts.next}`, time: earningsTimes.today, href: earningsLinks.cashOut },
    ],
  },
};

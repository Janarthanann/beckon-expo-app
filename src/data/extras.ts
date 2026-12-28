import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import type { ImageKey } from './images';
import { elena } from './profile';
import { driverDay, notifications, rideOptions, today, trip, usd } from './story';

/**
 * iOS Extras & Watch (Figma page 2:19: iOS Extras · 01–11, Light 10014:31716…31873 / Dark 12017:13548…13705; Watch · 01
 * 10016:14036), verbatim from Figma. Story: Friday, Nov 20: the time-to-leave push (4:22), the Lock Screen at 4:23, Elena 2 min away
 * (4:26), "Elena is here" (4:28), on the trip at 4:41 (13 min · 6.9 mi left), "Arriving at SEA in 3 min" (4:51) and arrived (4:54).
 */

/** Where the previews' taps go (other flows' routes, typed loosely so they can land after this file). */
const r = (path: string) => path as Href;
export const to = {
  home: r('/home'),
  where: r('/where'),
  whereSaved: r('/where/saved'),
  ride: r('/ride'),
  ask: r('/ask'),
  askPlan: r('/ask/plan'),
  arriving: r('/trip/arriving'),
  here: r('/trip/here'),
  onTrip: r('/trip/on-trip'),
  nearly: r('/trip/nearly'),
  arrived: r('/trip/arrived'),
  rate: r('/trip/rate'),
  chat: r('/trip/chat'),
  share: r('/schedule/share'),
  /** Scheduled rides as they stand after Ask Beckon booked Mon, Nov 30 (Schedule & share's `scheduleHref.listAfterAsk`). */
  scheduled: r('/schedule/list?monday=nov30'),
  // The previews themselves.
  extras: r('/extras'),
  homeScreen: r('/extras/home-screen'),
  lockScreen: r('/extras/lock-screen'),
  liveArriving: r('/extras/live-arriving'),
  liveOnTrip: r('/extras/live-on-trip'),
  liveArrived: r('/extras/live-arrived'),
  islandCompact: r('/extras/island-compact'),
  islandExpanded: r('/extras/island-expanded'),
  notifyHere: r('/extras/notify-here'),
  notifyArriving: r('/extras/notify-arriving'),
  quickActions: r('/extras/quick-actions'),
  widgets: r('/extras/widgets'),
  watch: r('/extras/watch'),
};

/**
 * The tab a link opens on, so Back lands in the app (the first match wins): each tab's own address, then the flows pushed over Home
 * (Where to, Request a ride, Your ride and its Share trip status sheet, Ask Beckon) and Schedule & share over Activity (its Upcoming opens
 * the scheduled rides).
 */
export const TAB_OF: [string, Href][] = [
  ['/home', r('/home')],
  ['/activity', r('/activity')],
  ['/wallet', r('/wallet')],
  ['/account', r('/account')],
  ['/where', r('/home')],
  ['/ride', r('/home')],
  ['/trip', r('/home')],
  ['/ask', r('/home')],
  ['/schedule/share', r('/home')],
  ['/schedule', r('/activity')],
];

const plate = elena.plate;
const pin = trip.pin;

/** `/extras`: the index of every preview, in Figma's order (an app addition: Figma has the frames, not a list). */
export const index = {
  title: 'Widgets & Watch',
  intro:
    'How Beckon shows up outside the app: Home Screen widgets, the Lock Screen, Live Activities, the Dynamic Island, notifications, quick actions and the Apple Watch, drawn at real size. Tap what’s on them to open the app there.',
  iphoneLabel: 'iPhone',
  previews: [
    { key: '01', icon: 'house', title: 'Home Screen widgets', detail: 'Live ride · Ride to work · 4:41 PM', to: to.homeScreen },
    { key: '02', icon: 'lock-simple', title: 'Lock Screen', detail: 'Time to leave for SEA · 4:23 PM', to: to.lockScreen },
    { key: '03', icon: 'car', title: 'Live Activity · Driver arriving', detail: 'Elena 2 min away · 4:26 PM', to: to.liveArriving },
    { key: '04', icon: 'navigation-arrow', title: 'Live Activity · On trip', detail: 'At SEA by 4:54 PM · 4:41 PM', to: to.liveOnTrip },
    { key: '05', icon: 'check-circle', title: 'Live Activity · Arrived', detail: 'SEA Departures · 4:54 PM', to: to.liveArrived },
    { key: '06', icon: 'device-mobile', title: 'Dynamic Island · Compact', detail: 'Elena 2 min away · 4:26 PM', to: to.islandCompact },
    { key: '07', icon: 'device-mobile', title: 'Dynamic Island · Expanded', detail: 'Arriving 4:54 PM · 4:41 PM', to: to.islandExpanded },
    { key: '08', icon: 'bell', title: 'Notification · Elena is here', detail: 'With actions · 4:28 PM', to: to.notifyHere },
    { key: '09', icon: 'bell', title: 'Notification · Arriving at SEA', detail: 'Time Sensitive · 4:51 PM', to: to.notifyArriving },
    { key: '10', icon: 'dots-three', title: 'Quick actions', detail: 'Long-press the icon · 4:24 PM', to: to.quickActions },
    { key: '11', icon: 'squares-four', title: 'Widget gallery', detail: 'Every size and state', to: to.widgets },
  ] as { key: string; icon: IconName; title: string; detail: string; to: Href }[],
  watchLabel: 'Apple Watch',
  watch: { icon: 'watch' as IconName, title: 'Watch · Ride status', detail: 'Elena arrives 4:28 · 4:26 PM', to: to.watch },
  build: 'Previews drawn in the app. Shipping them needs a development build with native targets: a widget extension (widgets and Live Activities) and a watchOS target (the Watch).',
};

// ——— The widgets, accessories, Live Activities and the island (Figma components in iOS Extras) ——————————————————————————————————

/**
 * The ride's progress, as Figma draws it on every bar and ring: 35% at 4:26 (Elena 2 min away), 53% at 4:41 (13 min · 6.9 mi left), 88%
 * at 4:51 (3 min left), 100% at the curb.
 */
export const progressAt = { '4:26': 0.35, '4:41': 0.53, '4:51': 0.88, '4:54': 1 } as const;

/** Widget · Live ride (Medium: the trip at 4:41; Small: by story time). */
export const liveRide = {
  header: `Ride to SEA · ${rideOptions.standard.name}`,
  plate,
  title: trip.onTrip.arrive,
  detail: 'Arrive at SEA Departures',
  minutes: 13,
  share: progressAt['4:41'],
  left: '6.9 mi left',
  via: 'via I-5 S',
  small: {
    '4:26': { label: 'Elena arrives', time: '4:28', detail: `PIN ${pin} · ${plate}`, minutes: 2, share: progressAt['4:26'] },
    '4:41': { label: 'Arrive at SEA', time: '4:54', detail: `Elena · ${plate}`, minutes: 13, share: progressAt['4:41'] },
    '4:51': { label: 'Arrive at SEA', time: '4:54', detail: `Elena · ${plate}`, minutes: 3, share: progressAt['4:51'] },
  },
};
export type SmallRideTime = keyof typeof liveRide.small;

/** Widget · Ride to work: her usual Monday ride, Mon Nov 30 at 8:40 AM (Medium), and the Small one on the Lakeline Studio photo. */
export const rideToWork = {
  title: 'Ride to work',
  date: 'Mon, Nov 30',
  time: '8:40 AM',
  route: 'Home → Work · 400 Westlake Ave N',
  detail: 'Standard · est. $16.85',
  tag: 'Scheduled',
  small: { kicker: 'Ride to work', time: 'Mon 8:40 AM', detail: 'Standard · est. $16.85', photo: 'photoLakelineStudio' as ImageKey },
};

/** Widget · Rides nearby (4:24): Standard 4, Comfort 6, XL 9 min from the usual corner. */
export const ridesNearbyWidget = {
  title: 'Rides nearby',
  place: trip.from.name,
  rides: (['standard', 'comfort', 'xl'] as const).map((id) => ({ id, name: rideOptions[id].name, away: rideOptions[id].nearby })),
  hint: 'Leave by 4:30 to beat I-5 traffic',
  small: { time: '4 min', title: 'Standard nearby', detail: 'Comfort 6 · XL 9 min' },
};

/** Widget · Driver (Small, Beckon Driver): Elena's day at 4:57. */
export const driverWidget = {
  kicker: 'Today',
  amount: usd(driverDay.after.total),
  detail: `${driverDay.after.trips} trips · ${driverDay.watch.online}`,
  queue: `SEA queue · ${driverDay.queue.place}`,
};

export type LiveState = 'arriving' | 'onTrip' | 'arrived' | 'driver';

/** Live Activity (Lock Screen, 370 wide): Driver arriving (4:26), On trip (4:41), Arrived (4:54) and Beckon Driver's. */
export const liveActivity: Record<LiveState, { header: string; trailing: string; title: string; detail: string; progress: number; left: string; right: string; minutes?: number }> = {
  arriving: {
    header: `Pickup · ${trip.from.name}`,
    trailing: plate,
    title: '2 min away',
    detail: `Elena · ${elena.vehicle}`,
    progress: progressAt['4:26'],
    left: `Pickup at ${trip.times.pickedUp}`,
    right: `PIN ${pin}`,
  },
  onTrip: {
    header: liveRide.header,
    trailing: plate,
    title: trip.onTrip.arrive,
    detail: liveRide.detail,
    progress: progressAt['4:41'],
    left: liveRide.left,
    right: liveRide.via,
    minutes: 13,
  },
  arrived: {
    header: liveRide.header,
    trailing: usd(rideOptions.standard.price),
    title: 'Arrived',
    detail: 'SEA Departures, Upper Drive',
    progress: 1,
    left: `${trip.distance} · ${trip.duration}`,
    right: 'Rate Elena',
  },
  driver: {
    header: 'Beckon Driver · Standard',
    trailing: usd(driverDay.tripPay.fare),
    title: trip.onTrip.arrive,
    detail: 'Drop off Maya · SEA Departures',
    progress: progressAt['4:41'],
    left: liveRide.left,
    right: 'Upper Drive',
    minutes: 13,
  },
};

/** Dynamic Island: Compact ("13 min", "2 min", "3 min"), Minimal ("2"), Expanded (4:41) and Expanded · Alert ("Elena is here", 4:28). */
export const island = {
  expanded: { minutes: '13 min', title: 'Arriving 4:54 PM', detail: 'SEA Departures · 6.9 mi left · via I-5 S', progress: progressAt['4:41'] },
  alert: { pin: `PIN ${pin}`, title: notifications.elenaIsHere.title, detail: `${elena.vehicle} · ${plate}` },
  minimal: { minutes: '2', share: 0.65 },
};

/** Lock Screen accessories (white on the wallpaper). */
export const accessories = {
  nearby: '4 min',
  eta: { minutes: '2', unit: 'min', share: 0.65 },
  rect: { title: 'Elena · 2 min', detail: `${plate} · Silver sedan`, share: 53 / 150 },
  inline: 'Elena · 2 min',
};

// ——— The screens ——————————————————————————————————————————————————————————————————————————————————————————————————————————————————

/** 02 Lock Screen at 4:23: "SEA · 26 min", Standard at $38.20 and the 4:22 time-to-leave push. */
export const lockScreen = {
  date: 'Fri 20',
  inline: `SEA · ${trip.duration}`,
  time: notifications.lockScreen.at,
  nearby: accessories.nearby,
  rect: { title: `${rideOptions.standard.name} · ${usd(rideOptions.standard.price)}`, detail: 'At Departures by 4:54' },
  notification: { title: notifications.timeToLeave.title, body: notifications.timeToLeave.body, time: '1m ago' },
};

/** 03–05 Live Activity on the Lock Screen. */
export const lockDate = today.date;
export const liveTimes = { arriving: '4:26', onTrip: '4:41', arrived: '4:54' };

/** 06, 09: the compact island's minutes by story time. */
export const islandMinutes = { '4:26': '2 min', '4:41': '13 min', '4:51': '3 min' } as const;

/** 08 Notification · Elena is here (4:28), long-pressed over the Lock Screen: the map, the message, Elena, and its actions. */
export const elenaHere = {
  time: '4:28',
  inline: notifications.elenaIsHere.title,
  rect: { title: notifications.elenaIsHere.title, detail: `PIN ${pin} · ${plate}`, share: 53 / 150 },
  app: 'Beckon',
  when: 'now',
  title: notifications.elenaIsHere.title,
  body: notifications.elenaIsHere.body,
  summary: `${elena.name} · ★ ${elena.rating} · ${elena.rides}`,
  actions: [
    { key: 'message', label: `Message ${elena.first}`, icon: 'chat-circle-dots' as IconName },
    { key: 'call', label: `Call ${elena.first}`, icon: 'phone' as IconName },
    { key: 'share', label: 'Share trip status', icon: 'export' as IconName },
  ],
};

/** 09 Notification · Arriving at SEA (Time Sensitive) at 4:51. */
export const arrivingSea = { title: notifications.arrivingAtSea.title, body: notifications.arrivingAtSea.body, time: 'now' };

/** 10 Quick actions: the Beckon icon long-pressed at 4:24 (Story canon: Ride to SEA · Ride to work · Ask Beckon · Where to?). */
export const quickActions = [
  { key: 'sea', label: notifications.quickActions[0], detail: 'Departures · leave by 4:30', icon: 'airplane-takeoff' as IconName, to: to.ride },
  { key: 'work', label: notifications.quickActions[1], detail: '400 Westlake Ave N', icon: 'briefcase' as IconName, to: to.whereSaved },
  { key: 'ask', label: notifications.quickActions[2], icon: 'sparkle' as IconName, to: to.ask },
  { key: 'where', label: notifications.quickActions[3], icon: 'magnifying-glass' as IconName, to: to.where },
] as { key: string; label: string; detail?: string; icon: IconName; to: Href }[];

/** 11 Widget gallery: Figma's board as a scrolling screen, the widgets at their real sizes. */
export const gallery = {
  title: 'Widgets & Live Activities',
  intro: 'Home Screen widgets, Lock Screen accessories, Live Activities and the Dynamic Island for Beckon and Beckon Driver. All are components in iOS Extras.',
  sections: {
    home: { title: 'Home Screen widgets', detail: 'Medium 362 × 170 · Small 170 × 170' },
    lock: { title: 'Lock Screen', detail: 'Accessories sit on the wallpaper in white' },
    live: { title: 'Live Activities', detail: 'Lock Screen · 370 wide · Driver arriving, On trip, Arrived · Driver (Beckon Driver)' },
    island: { title: 'Dynamic Island', detail: 'Compact 216 · Minimal 37 · Expanded 370 · always black' },
  },
};

/** Watch · 01 Ride status (208 × 248, always Dark) at 4:26: Elena 2 min away. */
export const watch = {
  app: 'Beckon',
  time: '4:26',
  minutes: '2',
  share: progressAt['4:26'],
  title: 'Elena arrives 4:28',
  detail: `PIN ${pin} · ${plate}`,
  message: 'Message',
  device: 'Watch · Ride status',
};

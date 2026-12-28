import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { notifications, places, rideOptions, ridesNearby, scheduleShare, type RideTypeId } from './story';

/**
 * Home (Figma page 2:10, Fri Nov 20): Maya's map-first Home at 4:24 PM and its states. 01 Home, 02 Driver on the way (4:25, the Live
 * Bar), 03 On trip (4:41), 04 Move the pickup pin, 05 Notifications, 06 First visit (no saved places), 07 Loading, 08 Offline (4:26),
 * 09 Location off and 10 Late night (11:30 PM). The copy, numbers and links of the 10 screens, built on `story.ts`; the Figma screens
 * are the final source.
 */

/** The status-bar story times (the app shows the device's time). */
export const homeTimes = { home: '4:24 PM', driver: '4:25 PM', trip: '4:41 PM', offline: '4:26 PM', lateNight: '11:30 PM' } as const;

/**
 * Where Home goes. Its own screens, then the Where to screens it opens and the other flows' screens (theirs to build): Ride options and
 * its Comfort / XL details, Ask Beckon, Your ride (the Live Bar), Schedule & share's Trusted contacts, Activity's Thursday receipt and
 * Account's Beckon One.
 */
export const homeHref = {
  home: '/home' as Href,
  /** 04 Move the pickup pin (the pickup pin's callout). */
  pickup: '/home/pickup' as Href,
  /** 05 Notifications (Maya's photo: Figma draws no bell). */
  notifications: '/home/notifications' as Href,
  firstVisit: '/home/first-visit' as Href,
  lateNight: '/home/late-night' as Href,
  loading: '/states/loading' as Href,
  offline: '/states/offline' as Href,
  locationOff: '/states/location-off' as Href,
  // Where to.
  where: '/where' as Href,
  schedule: '/where/schedule' as Href,
  airport: '/where/airport' as Href,
  saved: '/where/saved' as Href,
  // Other flows.
  ride: '/ride' as Href,
  rideComfort: '/ride/comfort' as Href,
  rideXl: '/ride/xl' as Href,
  ask: '/ask' as Href,
  askPlan: '/ask/plan' as Href,
  /** The Live Bar's targets (Request a ride and Your ride set the same ones). */
  tripArriving: '/trip/arriving' as Href,
  tripOnTrip: '/trip/on-trip' as Href,
  /** Schedule & share 06 Trusted contacts: "Share automatically · Rides after 9 PM" (Late night's Edit). */
  contacts: '/schedule/contacts' as Href,
  /** Activity 03 Receipt: Thursday's Work → Home (the receipt notification). */
  receipt: '/activity/receipt' as Href,
  /** Account 05 Beckon One (the "Try Beckon One" notification). */
  beckonOne: '/account/one' as Href,
} as const;

/** Each "Rides nearby" tile's ride screen: Standard → Ride options, Comfort and XL → their details. */
export const rideTileHref: Record<RideTypeId, Href> = { standard: homeHref.ride, comfort: homeHref.rideComfort, xl: homeHref.rideXl };

/**
 * 07 Loading hands over after a moment (`LOADING_MS`) to `next`: `back` (the screen it was opened from, after Locate), `home` (Home 01,
 * Offline's Try again) or one of the states. A plain link (no `next`) holds the bones, for screenshots.
 */
export type LoadingNext = 'back' | 'home' | 'first-visit' | 'offline' | 'location-off' | 'late-night';
export const LOADING_MS = 1400;
export const loadingHref = (next: LoadingNext) => `/states/loading?next=${next}` as Href;
export const loadingNextHref: Record<Exclude<LoadingNext, 'back'>, Href> = {
  home: homeHref.home,
  'first-visit': homeHref.firstVisit,
  offline: homeHref.offline,
  'location-off': homeHref.locationOff,
  'late-night': homeHref.lateNight,
};

/** The sheet's copy on every Home state. */
export const homeCopy = {
  ridesNearby: ridesNearby.title,
  /** "3 cars within 4 min" (01, 06); Loading "Finding cars…"; Offline "Offline"; Late night "2 cars within 6 min". */
  carsNearby: ridesNearby.detail,
  findingCars: 'Finding cars…',
  /** The tiles' "4 min away" (01, 06) and Late night's 6 / 9 / 14 min. */
  tiles: { standard: rideOptions.standard.nearby, comfort: rideOptions.comfort.nearby, xl: rideOptions.xl.nearby } as Record<RideTypeId, string>,
  lateTiles: { standard: '6 min away', comfort: '9 min away', xl: '14 min away' } as Record<RideTypeId, string>,
} as const;

/** 04 Move the pickup pin. */
export const pickupCopy = {
  hint: 'Drag the map to move your pickup',
  kicker: 'Pickup spot',
  title: places.pickup.name,
  detail: places.pickup.detail,
  action: 'Set pickup spot',
} as const;

/** 06 First visit: no Home or Work yet, and Ask Beckon's first tip. */
export const firstVisitCopy = {
  addHome: 'Add Home',
  addWork: 'Add Work',
  cue: 'Plan a ride in your own words, like “Get me to SEA by 5:30 with 2 bags.”',
  initials: 'MO',
} as const;

/** 08 Offline (4:26 PM). */
export const offlineCopy = {
  banner: 'You’re offline',
  updated: scheduleShare.offline.lastUpdated,
  header: 'Offline',
  title: 'Can’t load rides right now',
  body: 'Check your connection, then try again.',
  action: 'Try again',
} as const;

/** 09 Location off. */
export const locationOffCopy = {
  title: 'Location is off',
  body: 'Turn it on so Beckon can set your pickup spot and show cars near you.',
  primary: 'Turn on Location',
  secondary: 'Enter a pickup address',
} as const;

/** 10 Late night (11:30 PM): trips after 9 PM are shared with Jordan automatically. */
export const lateNightCopy = {
  title: 'Riding late tonight?',
  detail: scheduleShare.lateNight.sharing,
  action: 'Edit',
  cars: scheduleShare.lateNight.cars,
} as const;

export type HomeNotice = { id: string; icon: IconName; title: string; body: string; time: string; timeSensitive?: boolean; href?: Href };

/**
 * 05 Notifications (Fri Nov 20, in-app style, the glyphs in `icon/brand`). Today: the 4:22 PM "Time to leave for SEA" push (Ride
 * options) and 2:05 PM "Light rain tonight" (Home tonight, 10 Late night). Earlier: Thursday's receipt (Activity 03) and "Try Beckon One"
 * (Account 05).
 */
export const homeNotices = {
  title: 'Notifications',
  today: 'Today',
  earlier: 'Earlier',
  todayItems: [
    { id: 'leave', icon: 'sparkle-fill', title: notifications.timeToLeave.title, body: notifications.timeToLeave.body, time: notifications.timeToLeave.at, timeSensitive: true, href: homeHref.ride },
    { id: 'rain', icon: 'cloud-rain', title: 'Light rain tonight', body: 'Pickups may take a couple of extra minutes, so leave a little early.', time: '2:05 PM', href: homeHref.lateNight },
  ] satisfies HomeNotice[],
  earlierItems: [
    { id: 'receipt', icon: 'receipt', title: 'Your receipt from Thursday', body: 'Work → Home · Comfort · $21.40, billed to Lakeline Studio.', time: 'Thu', href: homeHref.receipt },
    { id: 'one', icon: 'seal-check', title: 'Try Beckon One', body: 'No booking fee, 10% off Comfort and priority airport pickups for $9.99 a month.', time: 'Wed', href: homeHref.beckonOne },
  ] satisfies HomeNotice[],
} as const;

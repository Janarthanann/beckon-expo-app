import type { Href } from 'expo-router';
import { maya } from './profile';
import { people, places, scheduleShare, trip } from './story';

/**
 * Schedule & share (Figma page 2:14; Light 12017:13018 … 18085:1012, Dark 12018:15269 … 18085:1001): Friday, November 20 at home,
 * 12:41–12:52 PM (Maya books her return trip, checks her scheduled rides, cancels the Mon, Nov 23 work ride, sets up Jordan and the
 * family profile), then 4:27–4:28 PM on the SEA ride (the ride PIN, and sharing the trip with Jordan as Elena arrives). The copy,
 * numbers and links of the 11 screens; `useSchedule` keeps the choices made on them.
 */

/** Each screen's story time (the Figma status bars). The app's status bar shows the device's time. */
export const scheduleTimes = {
  schedule: '12:41 PM',
  returnTrip: '12:42 PM',
  confirmed: '12:43 PM',
  list: '12:44 PM',
  change: '12:45 PM',
  cancel: '12:46 PM',
  someone: '12:48 PM',
  family: '12:50 PM',
  contacts: '12:52 PM',
  pin: '4:27 PM',
  share: '4:28 PM',
} as const;

/** The flow's routes, and the screens around it it opens. */
export const scheduleHref = {
  schedule: '/schedule' as Href,
  list: '/schedule/list' as Href,
  /** Scheduled rides after Ask Beckon booked Mon, Nov 30 (12:50): the return trip and Nov 30 (Activity's Upcoming, Ask Beckon 07). */
  listAfterAsk: { pathname: '/schedule/list', params: { monday: 'nov30' } } as Href,
  returnTrip: '/schedule/return' as Href,
  someone: '/schedule/someone' as Href,
  share: '/schedule/share' as Href,
  contacts: '/schedule/contacts' as Href,
  family: '/schedule/family' as Href,
  pin: '/schedule/pin' as Href,
  confirmed: '/schedule/confirmed' as Href,
  change: '/schedule/change' as Href,
  cancel: '/schedule/cancel' as Href,
  /** Your ride 03 "Elena is here" (4:28): the screen the share sheet sits over in Figma. */
  tripHere: '/trip/here' as Href,
} as const;

// ——— Time ————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————

/** "3:15 PM" → minutes after midnight. */
export function toMinutes(time: string) {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time);
  if (!m) return 0;
  return ((Number(m[1]) % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + Number(m[2]);
}

/** Minutes after midnight → "3:43 PM" (or "3:43" without the AM / PM). */
export function clock(minutes: number, suffix = true) {
  const h24 = Math.floor(minutes / 60) % 24;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = String(minutes % 60).padStart(2, '0');
  return suffix ? `${h}:${mm} ${h24 < 12 ? 'AM' : 'PM'}` : `${h}:${mm}`;
}

/** `time` plus `minutes`, as a clock time. */
export const later = (time: string, minutes: number, suffix = true) => clock(toMinutes(time) + minutes, suffix);

// ——— The calendar (Schedule a ride) ——————————————————————————————————————————————————————————————————————————————————————————————

/** November 2026 (Nov 1 is a Sunday): today is Fri, Nov 20; the days before it are muted. */
export const calendar = {
  month: 'November 2026',
  monthShort: 'Nov',
  weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  /** Nov 1's weekday (0 = Sunday). */
  firstWeekday: 0,
  days: 30,
  today: 20,
} as const;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/** A November day as the screens write it: "Sun, Nov 29". */
export const dayLabel = (day: number) => `${WEEKDAYS[(calendar.firstWeekday + day - 1) % 7]}, ${calendar.monthShort} ${day}`;

// ——— The scheduled rides ——————————————————————————————————————————————————————————————————————————————————————————————————————————

export type ScheduledRideId = 'monday23' | 'return' | 'monday30';

export type ScheduledRide = {
  id: ScheduledRideId;
  /** The card's kicker ("YOUR USUAL MONDAY RIDE"). */
  kicker: string;
  day: number;
  time: string;
  /** The pickup times the time chips offer (Schedule a ride, Change ride). */
  times: readonly string[];
  pickup: string;
  destination: string;
  rideType: 'Standard' | 'Comfort';
  price: string;
  /** "Home → Work" (the cancel alert). */
  route: string;
  /** The ride's length: arrival = pickup + this (3:15 → 3:43 PM, 8:40 → 8:52 AM). */
  minutes: number;
  /** The cancel alert's title. */
  cancelTitle: string;
};

const usualMonday = {
  kicker: 'YOUR USUAL MONDAY RIDE',
  time: '8:40 AM',
  times: ['8:30 AM', '8:40 AM', '8:50 AM'],
  pickup: `${places.home.name} · 1123 E Pine St`,
  destination: `${places.work.name} · ${places.work.address}`,
  rideType: 'Standard',
  price: 'est. $16.85',
  route: 'Home → Work',
  minutes: 12,
  cancelTitle: 'Cancel your Monday ride?',
} as const;

/**
 * Maya's scheduled rides: her usual Monday ride to work (Mon, Nov 23, cancelled at 12:46 because she's away Nov 20–29; Ask Beckon books
 * Mon, Nov 30 at 12:50) and her return from SEA (Sun, Nov 29, 3:15 PM, Comfort, est. $48.60, booked at 12:41–12:43, arriving about
 * 3:43 PM).
 */
export const scheduledRides: Record<ScheduledRideId, ScheduledRide> = {
  monday23: { id: 'monday23', day: 23, ...usualMonday },
  monday30: { id: 'monday30', day: 30, ...usualMonday },
  return: {
    id: 'return',
    kicker: 'RETURN TRIP',
    day: 29,
    time: '3:15 PM',
    times: ['3:00 PM', '3:15 PM', '3:30 PM'],
    pickup: 'SEA · Arrivals, Lower Drive',
    destination: `${places.home.name} · 1123 E Pine St`,
    rideType: 'Comfort',
    price: 'est. $48.60',
    route: 'SEA Arrivals → Home',
    minutes: 28,
    cancelTitle: 'Cancel your return trip?',
  },
};

/** "Mon, Nov 23 · 8:40 AM" */
export const rideWhen = (day: number, time: string) => `${dayLabel(day)} · ${time}`;

// ——— 01 Schedule a ride (12:41) ———————————————————————————————————————————————————————————————————————————————————————————————————

export const scheduleCopy = {
  title: 'Schedule a ride',
  pickup: { place: 'SEA · Arrivals', detail: 'Lower Drive' },
  destination: { place: places.home.name, detail: places.home.address },
  pickupTime: (day: number) => `Pickup time · ${dayLabel(day)}`,
  /** "Your driver arrives between 3:15 and 3:25 PM." (a 10-minute window). */
  window: (time: string) => `Your driver arrives between ${later(time, 0, false)} and ${later(time, 10)}.`,
  action: 'Set pickup time',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
} as const;

// ——— 02 Scheduled rides (12:44) ——————————————————————————————————————————————————————————————————————————————————————————————————

/** Which rides the list shows, in order: before the cancel (Figma 02) and after Ask Beckon booked Nov 30. */
export const listOrder = {
  before: ['monday23', 'return'] as ScheduledRideId[],
  afterAsk: ['return', 'monday30'] as ScheduledRideId[],
};

export const listCopy = {
  title: 'Scheduled rides',
  intro: (n: number) => (n === 0 ? 'No upcoming rides.' : `${n} upcoming ride${n === 1 ? '' : 's'}. Free to change or cancel up to 1 hour before pickup.`),
  footnote: 'We’ll find your driver about 15 min before each pickup.',
  action: 'Schedule a ride',
  change: 'Change',
  cancel: 'Cancel ride',
} as const;

// ——— 03 Return trip (12:42) ——————————————————————————————————————————————————————————————————————————————————————————————————————

export const returnCopy = {
  title: 'Return trip',
  pickupLine: (time: string) => `${time} pickup`,
  from: { place: 'SEA · Arrivals', detail: 'Lower Drive' },
  to: { place: places.home.name, detail: places.home.address },
  arrive: (time: string) => `Arrive about ${later(time, scheduledRides.return.minutes)}`,
  distance: trip.distance,
  ride: 'Ride',
  seats: 4,
  note: 'Price is an estimate. Free to cancel up to 1 hour before pickup.',
  method: maya.card,
  profile: 'Personal',
  action: 'Reserve Comfort',
} as const;

// ——— 04 Book for someone else (12:48) ————————————————————————————————————————————————————————————————————————————————————————————

export type RiderId = 'me' | 'jordan';

export const someoneCopy = {
  title: 'Who’s riding?',
  intro: 'Book a ride for family or a friend. They get the driver, car and PIN by text.',
  riders: [
    { id: 'me' as RiderId, title: 'Me', subtitle: `${maya.name} · ${maya.phone}` },
    { id: 'jordan' as RiderId, title: people.jordan.name, subtitle: 'Brother · (206) 555-0139' },
  ],
  someoneElse: { title: 'Someone else', subtitle: 'Choose from your contacts' },
  updates: 'Text Jordan trip updates',
  youPay: 'You pay',
  /** The Primary button for each rider. */
  action: { me: 'Continue', jordan: 'Continue with Jordan' } as Record<RiderId, string>,
} as const;

// ——— 05 Share trip status (4:28, as Elena arrives) ———————————————————————————————————————————————————————————————————————————————

export const shareCopy = {
  title: 'Share trip status',
  body: 'Jordan can follow your ride live until you arrive.',
  contact: { title: people.jordan.name, subtitle: 'Trusted contact · (206) 555-0139' },
  link: { title: 'Live trip link', subtitle: trip.share.link },
  copy: 'Copy the link',
  footnote: 'Jordan sees your driver, car, route and arrival time. Sharing ends when you arrive at SEA.',
  action: 'Share with Jordan',
  back: 'Back',
} as const;

/**
 * The map behind the sheet (Figma 05): Map · Capitol Hill at y −80, the pickup pin at 11th Ave & E Pine St and Elena's car just past
 * the corner on E Pine St, heading east (her Figma position, in map points).
 */
export const shareMap = { top: -80, car: [224, 302] as const, heading: 90 } as const;

// ——— 06 Trusted contacts (12:52) ——————————————————————————————————————————————————————————————————————————————————————————————————

export const contactsCopy = {
  title: 'Trusted contacts',
  intro: 'Share your live trip with people you trust. They see your driver, car and route.',
  jordan: { title: people.jordan.name, subtitle: 'Brother · (206) 555-0139' },
  add: 'Add a contact',
  section: 'Share automatically',
  afterNine: 'Rides after 9 PM',
  everyRide: 'Every ride',
  footnote: 'Jordan gets a text with a live link. Sharing ends when you arrive.',
} as const;

// ——— 07 Family profile (12:50) ————————————————————————————————————————————————————————————————————————————————————————————————————

export const familyCopy = {
  title: 'Family profile',
  name: scheduleShare.familyProfile.name,
  summary: `2 members · rides charged to ${maya.card}`,
  maya: { title: maya.name, subtitle: 'You · Organizer' },
  jordan: { title: people.jordan.name, subtitle: 'Member · rides on your card' },
  invite: 'Invite a family member',
  settings: 'Settings',
  payment: { label: 'Family payment', value: maya.card },
  limit: { label: 'Monthly limit for Jordan', value: '$150' },
  tellMe: 'Tell me when Jordan rides',
  footnote: 'You see Jordan’s trips and receipts. He sees only his own.',
} as const;

// ——— 08 Ride PIN (4:27) ———————————————————————————————————————————————————————————————————————————————————————————————————————————

export type PinWhen = 'every' | 'night';

export const pinCopy = {
  title: 'Ride PIN',
  card: { title: 'This ride’s PIN', body: 'Read it out so Elena can start the trip', pin: trip.pin },
  body: 'Your driver can’t start the trip until they enter your PIN. Check the car and plate first.',
  use: 'Use a ride PIN',
  askOn: 'Ask for a PIN on',
  options: [
    { id: 'every' as PinWhen, title: 'Every ride', subtitle: 'A new 4-digit PIN for each trip', icon: 'shield-check' as const },
    { id: 'night' as PinWhen, title: 'Night rides only', subtitle: 'Rides between 9 PM and 6 AM', icon: 'moon' as const },
  ],
  footnote: 'Never share your PIN in chat. Beckon will never ask for it.',
} as const;

// ——— 09 Reserve confirmed (12:43) ————————————————————————————————————————————————————————————————————————————————————————————————

export const confirmedCopy = {
  close: 'Close',
  title: 'Your ride is reserved',
  body: 'We’ll find your driver about 15 minutes before pickup and let you know when they’re on the way.',
  kicker: 'RESERVED',
  calendar: 'Add to Calendar',
  action: 'Done',
} as const;

// ——— 10 Change a scheduled ride (12:45) ——————————————————————————————————————————————————————————————————————————————————————————

export const changeCopy = {
  title: 'Change ride',
  rows: (ride: ScheduledRide) => [
    { icon: 'calendar-blank' as const, label: 'Date', value: dayLabel(ride.day) },
    { icon: 'house' as const, label: 'Pickup', value: ride.pickup.split(' · ')[0] },
    { icon: 'briefcase' as const, label: 'Drop-off', value: ride.destination.split(' · ')[0] },
    { icon: 'car-profile' as const, label: 'Ride', value: ride.rideType },
    { icon: 'credit-card' as const, label: 'Payment', value: maya.card },
  ],
  pickupTime: 'Pickup time',
  /** "Standard · est. $16.85 · arrive about 8:52 AM" */
  detail: (ride: ScheduledRide, time: string) => `${ride.rideType} · ${ride.price} · arrive about ${later(time, ride.minutes)}`,
  cancel: 'Cancel this ride',
  action: 'Save changes',
} as const;

// ——— 11 Cancel a scheduled ride (12:46) ——————————————————————————————————————————————————————————————————————————————————————————

export const cancelCopy = {
  /** "Mon, Nov 23 · 8:40 AM, Home → Work. It’s free to cancel up to 1 hour before pickup." */
  message: (ride: ScheduledRide, time: string) => `${rideWhen(ride.day, time)}, ${ride.route}. It’s free to cancel up to 1 hour before pickup.`,
  keep: 'Keep ride',
  cancel: 'Cancel ride',
} as const;

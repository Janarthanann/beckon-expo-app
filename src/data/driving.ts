import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { chat, driverDay, people, trip, usd } from './story';
import { typographic } from './trip';

/**
 * Driver · Driving (Figma page 18054:25): Maya's SEA trip from Elena's side, Fri Nov 20. 01 New request (4:25, the 15-second ring) →
 * 02 To pickup (4:26) → 03 Arrived at pickup (4:28) → 04 Enter PIN (2814) → 05 On trip to SEA (4:41) → 06 Departures lane (4:52) →
 * 07 Drop-off (4:54) → 08 Trip complete (4:55, +$35.10) → 09 Rate rider (4:56) → the SEA queue; 10 Chat with Maya (4:56). The Figma
 * screens are the source for the copy below; the facts come from `story.ts`.
 */

export const tripHref = {
  request: '/driver/trip' as Href,
  toPickup: '/driver/trip/to-pickup' as Href,
  arrived: '/driver/trip/arrived' as Href,
  pin: '/driver/trip/pin' as Href,
  onTrip: '/driver/trip/on-trip' as Href,
  departures: '/driver/trip/departures' as Href,
  dropOff: '/driver/trip/drop-off' as Href,
  complete: '/driver/trip/complete' as Href,
  rate: '/driver/trip/rate' as Href,
  chat: '/driver/trip/chat' as Href,
  /** Back to the Drive tab (Decline, Trip complete's close and Go offline). */
  drive: '/driver/drive' as Href,
  /** Rate rider's Done: Earnings & account 06 Airport queue. */
  queue: '/driver/earnings/queue' as Href,
} as const;

/** Map · Capitol Hill's labels that Route · Elena → pickup covers in Figma (the route sits over the labels there). */
export const UNDER_ROUTE = ['Broadway'];

/** The status bar times Figma shows on each screen (the app shows the device's own clock). */
export const tripTimes = {
  request: '4:25 PM',
  toPickup: '4:26 PM',
  arrived: '4:28 PM',
  pin: '4:28 PM',
  onTrip: '4:41 PM',
  departures: '4:52 PM',
  dropOff: '4:54 PM',
  complete: '4:55 PM',
  rate: '4:56 PM',
  chat: '4:56 PM',
} as const;

/** Maya as the driver sees her in the sheets' rider row (a 40pt photo, ★ and the details). */
export const rider = {
  person: people.maya,
  name: people.maya.first,
  detail: '4.9 · 2 bags · Help with bags',
  call: 'Call Maya',
  message: 'Message Maya',
} as const;

/** 01 New request (18091:23200): the 4:25 offer, 15 seconds to accept (Figma draws it at 12). */
export const request = {
  ...driverDay.request,
  fare: usd(driverDay.request.fare),
  /** The ring Figma draws (12 of 15 seconds), shown with `?hold=1`. */
  figmaSeconds: 12,
  /** The ETA pill on Elena's route (Figma's `4 min`, on Broadway), in Map · Capitol Hill points. */
  eta: { label: '4 min', at: [137, 415] as const },
} as const;

export type NavStep = { icon: IconName; distance: string; turn: string };

/** 02 To pickup (18091:23297), 4:26: 0.2 mi to the right turn onto E Pine St. */
export const toPickup = {
  nav: { icon: 'arrow-bend-up-right', distance: '0.2 mi', turn: 'Turn right onto E Pine St' } satisfies NavStep,
  title: driverDay.navigation['4:26'].eta,
  body: `Picking up Maya at ${trip.from.name}`,
  swipe: 'Arrived at pickup',
} as const;

/** 03 Arrived at pickup (18091:27751), 4:28: free waiting until 4:30. Elena stops just west of the pin, facing east. */
export const arrived = {
  kicker: `Arrived · ${trip.times.here}`,
  title: 'Waiting for Maya',
  body: `She knows you’re here. Free waiting time ends at ${trip.approach.freeWaitingEnds}.`,
  note: '2 bags · Help with bags is on. Pop the trunk.',
  button: 'Enter PIN to start',
  car: { at: [170, 300] as const, heading: 90 },
} as const;

/** 04 Enter PIN (18091:27861): Maya reads out 2814. */
export const pinEntry = {
  nav: 'Start trip',
  title: 'Enter Maya’s PIN',
  body: 'Ask Maya to read out her 4-digit ride PIN before she gets in.',
  pin: trip.pin,
  match: 'PIN matches. You’re good to go.',
  swipe: 'Swipe to start trip',
  /** The keypad's letters, as on the phone pad. */
  keys: [
    ['1', ''],
    ['2', 'ABC'],
    ['3', 'DEF'],
    ['4', 'GHI'],
    ['5', 'JKL'],
    ['6', 'MNO'],
    ['7', 'PQRS'],
    ['8', 'TUV'],
    ['9', 'WXYZ'],
  ] as const,
} as const;

/** 05 On trip to SEA (18092:15231), 4:41: 13 min · 6.9 mi left, at Departures by 4:54. */
export const onTrip = {
  nav: { icon: 'arrow-up-right', distance: '3.8 mi', turn: 'Take the exit for SR 518 W' } satisfies NavStep,
  title: '13 min · 6.9 mi',
  body: `Arrive ${trip.onTrip.arrive} at SEA · Departures, Upper Drive · via I-5 S`,
  eta: trip.onTrip.arrive,
} as const;

/** 06 Departures lane (18092:15319), 4:52: 200 ft to keep left for the Upper Drive. Elena is on the last mile, heading south-west. */
export const departures = {
  nav: { icon: 'arrow-up', distance: '200 ft', turn: 'Keep left for Departures, Upper Drive' } satisfies NavStep,
  title: driverDay.navigation['4:52'].eta,
  body: 'Drop off at SEA · Departures, Upper Drive',
  line: 'The curb is busy by the first doors. Pull ahead for a quicker stop.',
  car: { at: [290, 174] as const, heading: 233.6 },
} as const;

/** 07 Drop-off (18093:21736), 4:54: at the Departures curb. */
export const dropOff = {
  kicker: `Arrived · ${trip.times.dropOff}`,
  title: 'Drop off Maya',
  body: 'SEA · Departures, Upper Drive',
  note: 'Help with bags is on: 2 bags in the trunk.',
  stats: [
    { value: trip.duration, label: 'Trip time' },
    { value: trip.distance, label: 'Distance' },
    { value: usd(driverDay.tripPay.fare), label: 'Fare' },
  ],
  swipe: 'Swipe to end trip',
  car: { at: [203, 297] as const, heading: 135.7 },
} as const;

/** 08 Trip complete (18093:21776), 4:55: +$35.10 ($29.10 + $6.00 tip); today $219.10 · 10 trips; the SEA queue #14. */
export const complete = {
  kicker: `Trip complete · ${trip.times.dropOff}`,
  earned: driverDay.tripPay.total,
  added: `Added to today: ${usd(driverDay.after.total)} · ${driverDay.after.trips} trips`,
  lines: [
    { label: `Fare · Standard · ${trip.duration} · ${trip.distance}`, value: usd(driverDay.tripPay.fare) },
    { label: 'Tip from Maya', value: usd(driverDay.tripPay.tip) },
  ],
  total: { label: 'You earned', value: usd(driverDay.tripPay.total) },
  nextUp: 'Next up at SEA',
  queue: { title: driverDay.queue.title, wait: driverDay.queue.wait, place: driverDay.queue.place },
  goOffline: 'Go offline',
  join: 'Join SEA queue',
} as const;

/** 09 Rate rider (18093:29350), 4:56: Elena gives Maya 5★, "On time" and "Easy pickup". */
export const rateRider = {
  nav: 'Rate your rider',
  title: 'How was your trip with Maya?',
  detail: `Capitol Hill → SEA · Departures · 4:28–4:54 PM`,
  stars: driverDay.ratesMaya.stars,
  compliments: ['On time', 'Easy pickup', 'Respectful', 'Great conversation'],
  picked: driverDay.ratesMaya.compliments,
  note: 'Ratings are private. Maya won’t see what you chose.',
  done: 'Done',
} as const;

/**
 * 10 Chat with Maya (18093:29461), 4:56: the rider's Your ride 10 conversation, mirrored (Elena's lines on the right). Before the trip
 * ends it shows the first four lines (4:25–4:26), as the rider's chat does; after it, all six and "Read 4:56 PM". Apostrophes are
 * typographic (’), as on the Figma screen and the rider's chat (`story.ts` keeps straight ones).
 */
export const driverChat = {
  lines: chat.map((line) => ({ ...line, text: typographic(line.text) })),
  name: people.maya.first,
  ended: `Trip ended ${trip.times.dropOff}`,
  /** The subtitle before the trip ends: on the way to the pickup, then on the trip. */
  pickup: `Pickup · ${trip.from.name}`,
  onTrip: 'On trip to SEA · Departures',
  stamps: { '4:25': 'Today 4:25 PM', '4:55': '4:55 PM' } as Record<string, string>,
  read: 'Read 4:56 PM',
  quickReplies: ['Thanks!', 'Safe travels!', 'See you!'],
  placeholder: 'Message Maya',
  call: 'Call Maya',
} as const;

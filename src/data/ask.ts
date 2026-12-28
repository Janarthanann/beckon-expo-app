import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { maya } from './profile';
import { askBeckon, places, rideOptions, trip, trips, usd, type RideTypeId } from './story';
import { typographic } from './trip';

/**
 * Ask Beckon (Figma page 2:15; Light 12019:12582, Dark 12020:13817): 01–03 are the SEA plan at 4:22–4:24 PM; 04–08 are at home at
 * 12:48–12:52 PM, after Maya booked her return at 12:41 (a voice question about Pike Place, then her usual Monday ride). Every line is
 * the Figma screen's; apostrophes are typographic (’).
 */

/** Where Ask Beckon goes. Request a ride, Where to and Schedule & share own the screens outside the flow. */
export const askHref = {
  ask: '/ask' as Href,
  sea: '/ask/sea' as Href,
  plan: '/ask/plan' as Href,
  voice: '/ask/voice' as Href,
  pike: '/ask/pike' as Href,
  monday: '/ask/monday' as Href,
  scheduled: '/ask/scheduled' as Href,
  knows: '/ask/knows' as Href,
  /** Ride options, Standard selected (and the Comfort / XL details). */
  ride: { standard: '/ride' as Href, comfort: '/ride/comfort' as Href, xl: '/ride/xl' as Href } satisfies Record<RideTypeId, Href>,
  ridePay: '/ride/pay' as Href,
  share: '/schedule/share' as Href,
  /** Scheduled rides after this booking: Sun, Nov 29 and the new Mon, Nov 30 (Schedule & share's list after Ask Beckon). */
  scheduleList: '/schedule/list?monday=nov30' as Href,
  /** Where to 08 Schedule (Mon, Nov 30 · 8:40 AM, pickup window 8:40–8:50 AM). */
  changeTime: '/where/schedule' as Href,
  home: '/home' as Href,
} as const;

/** Every Ask Beckon thread's nav bar title and composer placeholder. */
export const askChrome = { title: 'Ask Beckon', placeholder: 'Ask Beckon', knowsLabel: 'What Beckon knows' } as const;

/** What a typed (or dictated) question opens: the first match wins; anything else only answers the tap. */
export const askMatches: { test: RegExp; href: Href }[] = [
  { test: /\bsea\b|airport|flight|departures|5:30/i, href: askHref.sea },
  { test: /pike|how much|price|cost/i, href: askHref.pike },
  { test: /monday|usual|work/i, href: askHref.monday },
  { test: /share|jordan/i, href: askHref.share },
  { test: /know|remember/i, href: askHref.knows },
];

/** 01 Ask (4:22): the greeting and the four prompts, two to a row. */
export const askHome = {
  at: '4:22 PM',
  greeting: `Hi ${maya.first}, where are you headed?`,
  sub: 'Ask about rides, prices and timing.',
  kicker: 'Try asking',
  prompts: [
    { icon: 'airplane-takeoff' as IconName, prompt: askBeckon.sea.ask, href: askHref.sea },
    { icon: 'currency-dollar' as IconName, prompt: askBeckon.pikePlace.ask, href: askHref.pike },
    { icon: 'repeat' as IconName, prompt: askBeckon.monday.ask, href: askHref.monday },
    { icon: 'share-network' as IconName, prompt: `Share my ride with ${trip.share.with}`, href: askHref.share },
  ],
} as const;

/** A Ride Option Row's lines: "4 min away · 4:54 PM" and "$38.20". */
const option = (id: RideTypeId) => ({ id, seats: rideOptions[id].seats, eta: `${rideOptions[id].away} · ${rideOptions[id].arrival}`, price: usd(rideOptions[id].price) });

/** 02 "Get me to SEA by 5:30" (4:23): the answer and the three ride options, Standard selected. */
export const askSea = {
  at: '4:23 PM',
  stamp: 'Today 4:23 PM',
  ask: askBeckon.sea.ask,
  answer: askBeckon.sea.answer,
  options: (['standard', 'comfort', 'xl'] as const).map(option),
  book: (name: string) => `Book ${name}`,
  plan: 'See plan',
} as const;

/** 03 Plan (leave now) (4:24): pickup 4:28, Departures 4:54, the 6:40 PM flight. */
export const askPlan = {
  at: '4:24 PM',
  title: 'Your plan',
  kicker: 'Leave now',
  headline: `At Departures by ${rideOptions.standard.arrival}`,
  body: 'Traffic on I-5 builds after 4:30.\nLeave now to save 12 min.',
  steps: [
    { icon: 'map-pin' as IconName, time: trip.times.here, detail: `Pickup · ${places.pickup.name}` },
    { icon: 'suitcase' as IconName, time: trip.times.dropOff, detail: `SEA Departures · Upper Drive · ${trip.bags} bags` },
    { icon: 'airplane-takeoff' as IconName, time: trip.flight, detail: 'Your flight · 1 h 46 min after drop-off' },
  ],
  option: option('standard'),
  method: maya.card,
  profile: 'Personal',
  confirm: 'Confirm Standard',
} as const;

/** 04 Voice (12:48): the question as it's heard ("right now?" still settling), and the waveform's 25 bar heights (Figma, in points). */
export const askVoice = {
  at: '12:48 PM',
  kicker: 'Listening',
  heard: 'How much to Pike Place ',
  settling: 'right now?',
  finish: 'Tap to finish',
  bars: [8, 14, 24, 38, 22, 46, 60, 36, 18, 30, 52, 68, 44, 26, 14, 24, 40, 56, 32, 18, 10, 22, 34, 16, 8],
} as const;

/** 05 "How much to Pike Place?" (12:48): Standard $14.20, 3 min away, at Pike Place Market by 1:00 PM; 1.1 mi. */
export const askPike = {
  at: '12:48 PM',
  stamp: 'Today 12:48 PM',
  ask: askBeckon.pikePlace.ask,
  answer: askBeckon.pikePlace.answer,
  place: { title: places.pikePlace.name, subtitle: places.pikePlace.address, trailing: places.pikePlace.distance },
  option: { id: 'standard' as RideTypeId, seats: rideOptions.standard.seats, eta: '3 min away · 1:00 PM', price: usd(14.2) },
  book: 'Book Standard',
  notNow: 'Not now',
} as const;

const monday = trips.find((t) => t.id === 'monday');

/** The usual Monday ride (Mon, Nov 30, 8:40 AM, Home → Work, Standard, est. $16.85) as the Scheduled Ride Card shows it. */
const mondayCard = {
  when: monday?.when ?? 'Mon, Nov 30 · 8:40 AM',
  pickup: `Home · ${maya.home.split(',')[0]}`,
  destination: `Work · ${maya.work}`,
  details: `${monday?.type ?? 'Standard'} · ${monday?.price ?? 'est. $16.85'}`,
};

/** 06 "Book my usual Monday ride" (12:50). */
export const askMonday = {
  at: '12:50 PM',
  stamp: 'Today 12:50 PM',
  ask: askBeckon.monday.ask,
  answer: typographic(askBeckon.monday.answer),
  card: { ...mondayCard, kicker: 'Your usual' },
  book: 'Book it',
  change: 'Change time',
} as const;

/** 07 Scheduled from chat (12:50): "Book it", the confirmation and the toast. */
export const askScheduled = {
  at: '12:50 PM',
  yes: 'Book it',
  done: 'Done. You’re booked for Mon, Nov 30 at 8:40 AM. I’ll remind you the night before.',
  card: { ...mondayCard, kicker: 'Scheduled' },
  toast: askBeckon.monday.toast,
} as const;

/** 08 What Beckon knows (12:52): what the assistant uses, by group, and the learning switch. */
export const askKnows = {
  at: '12:52 PM',
  title: 'What Beckon knows',
  intro: 'Beckon uses this to plan rides and answer faster. Only you can see it, and you can change it anytime.',
  groups: [
    {
      label: 'Places',
      rows: [
        { icon: 'house' as IconName, label: 'Home', value: maya.home.split(',')[0] },
        { icon: 'briefcase' as IconName, label: 'Work', value: maya.work },
      ],
    },
    {
      label: 'Your usuals',
      rows: [
        { icon: 'repeat' as IconName, label: 'Monday ride', value: '8:40 AM · Standard' },
        { icon: 'map-pin' as IconName, label: 'Pickup spot', value: maya.pickup },
      ],
    },
    {
      label: 'People & work',
      rows: [
        { icon: 'shield-check' as IconName, label: 'Trusted contact', value: maya.safety.trustedContact },
        { icon: 'buildings' as IconName, label: 'Work rides', value: maya.company },
      ],
    },
  ],
  learning: { label: 'Learning', learn: 'Learn from my rides', clear: 'Clear what Beckon knows' },
} as const;

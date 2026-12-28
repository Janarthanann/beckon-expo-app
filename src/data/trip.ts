import type { Href } from 'expo-router';
import { elena, maya } from './profile';
import { chat, fare, places, trip, usd } from './story';

/**
 * Your ride (Figma page 2:16; Light 12018:867, Dark 12020:13051): Maya's airport trip from Elena's accept at 4:25 to the receipt at
 * 4:56, with the Safety toolkit (4:41) and the chat with Elena (4:26). Every line is the Figma screen's; names, prices and times
 * build on `story.ts` and `profile.ts`. Apostrophes are typographic (’), as on the Figma screens.
 */

/** Where Your ride goes. Share trip status, Ride PIN and Trusted contacts are Schedule & share's screens; Home is the rider tab. */
export const tripHref = {
  assigned: '/trip' as Href,
  arriving: '/trip/arriving' as Href,
  here: '/trip/here' as Href,
  onTrip: '/trip/on-trip' as Href,
  nearly: '/trip/nearly' as Href,
  arrived: '/trip/arrived' as Href,
  rate: '/trip/rate' as Href,
  receipt: '/trip/receipt' as Href,
  safety: '/trip/safety' as Href,
  chat: '/trip/chat' as Href,
  share: '/schedule/share' as Href,
  ridePin: '/schedule/pin' as Href,
  contacts: '/schedule/contacts' as Href,
  home: '/home' as Href,
} as const;

/** Straight apostrophes from the canon (`story.chat`, `askBeckon`) as the Figma screens set them. */
export const typographic = (text: string) => text.replace(/'/g, '’');

/** Elena as the rider sees her (Driver Card: "Elena Ruiz", "4.97 · 2,140 rides", "CDR 2471", "Silver hybrid sedan"). */
export const tripDriver = {
  name: elena.name,
  details: `${elena.rating} · ${elena.rides}`,
  plate: elena.plate,
  vehicle: elena.vehicle,
  message: `Message ${elena.first}`,
  /** The compact rows on 04 On trip and 08 Receipt: "Elena Ruiz · CDR 2471". */
  short: `${elena.name} · ${elena.plate}`,
} as const;

/** The Trip Route Card (01 Driver assigned, 08 Receipt): 11th Ave & E Pine St · Pickup · 4:28 PM → SEA · Departures · Upper Drive · 4:54 PM. */
export const tripRoute = {
  pickup: { place: places.pickup.name, detail: 'Pickup', time: trip.times.here },
  destination: { place: 'SEA · Departures', detail: 'Upper Drive', time: trip.times.dropOff },
} as const;

type Progress = { time: string; label: string; remaining: string; progress: number };

/**
 * The trip, step by step (Figma 01–06), with each frame's story time: what the sheet says, the Trip Progress (time, label, remaining
 * and the bar's share) and the map's ETA pill.
 */
export const tripSteps = {
  /** 01 Driver assigned (4:25). */
  assigned: { at: '4:25 PM', title: 'Elena is on her way', subtitle: `Arrives at ${trip.times.here} · ${trip.approach.accepted}`, eta: '4 min' },
  /** 02 Driver arriving (4:27). */
  arriving: {
    at: '4:27 PM',
    progress: { time: trip.times.here, label: `Pickup at ${places.pickup.name}`, remaining: '1 min · 0.2 mi away', progress: 0.85 } satisfies Progress,
    eta: '1 min',
  },
  /** 03 Elena is here (4:28): the ride PIN 2814. */
  here: {
    at: '4:28 PM',
    title: 'Elena is here',
    subtitle: `${elena.vehicle} · ${elena.plate} · on E Pine St`,
    pin: { title: 'Your PIN', body: 'Read it out so Elena can start the trip', digits: trip.pin },
  },
  /** 04 On trip (4:41): "13 min · 6.9 mi left", shared with Jordan. */
  onTrip: {
    at: '4:41 PM',
    progress: { time: trip.onTrip.arrive, label: 'Arrive at Departures', remaining: trip.onTrip.remaining, progress: 0.55 } satisfies Progress,
    driver: elena.vehicle,
    eta: trip.onTrip.arrive,
  },
  /** 05 Nearly there (4:52). */
  nearly: {
    at: '4:52 PM',
    title: 'Nearly there',
    subtitle: 'SEA · Departures, Upper Drive',
    progress: { time: trip.onTrip.arrive, label: 'Arrive at Departures', remaining: '2 min · 0.4 mi left', progress: 0.95 } satisfies Progress,
    bags: `Elena will help with your ${trip.bags} bags at the curb.`,
    eta: '2 min',
  },
  /** 06 Arrived at SEA (4:54). */
  arrived: {
    at: '4:54 PM',
    title: 'You’ve arrived',
    subtitle: `SEA · Departures, Upper Drive · ${trip.times.dropOff}`,
    progress: { time: trip.times.dropOff, label: 'Arrived at SEA Departures', remaining: `${trip.distance} · ${trip.duration} trip`, progress: 1 } satisfies Progress,
    note: `Have a good flight, ${maya.first}. Check the back seat before you go.`,
    rate: 'Rate your ride',
    eta: `Drop-off · ${trip.times.dropOff}`,
  },
} as const;

/** The tip options (Tip Selector) and what each adds; Custom has no designed screen, so it only answers the tap. */
export const TIP_OPTIONS = ['$3', '$5', '$6', 'Custom'] as const;
export type TipOption = (typeof TIP_OPTIONS)[number];
export const TIP_AMOUNTS: Record<Exclude<TipOption, 'Custom'>, number> = { $3: 3, $5: 5, $6: 6 };

/** 07 Rate & tip (4:55): 5★, "Smooth driving" and "Helped with bags", a $6.00 tip and a note. */
export const rateRide = {
  at: trip.times.rated,
  title: 'Rate your ride',
  question: 'How was your ride with Elena?',
  route: `${places.pickup.name} → SEA · Departures`,
  tipTitle: 'Add a tip for Elena',
  tipNote: 'Elena gets 100% of your tip.',
  noteLabel: 'Note for Elena',
  submit: (tip: number) => `Submit · ${usd(tip)} tip`,
  defaults: { stars: trip.rating.stars, compliments: trip.rating.compliments as readonly string[], tip: '$6' as Exclude<TipOption, 'Custom'>, note: 'Thank you for the help with my bags!' },
} as const;

/** 08 Receipt (4:56): $38.20 + the tip = $44.20, paid with Card •• 4417 · Personal. */
export const tripReceipt = {
  at: trip.times.receipt,
  title: 'Receipt',
  kicker: 'Fri, Nov 20 · Standard',
  paidWith: `Paid with ${trip.payment}`,
  fareLabel: 'Trip fare · Standard',
  fare: fare.total,
  tipLabel: 'Tip for Elena',
  payment: trip.payment,
  rated: (stars: number, tip: number) => `You rated ${stars} star${stars === 1 ? '' : 's'} and tipped ${usd(tip)}`,
  email: 'Email receipt',
} as const;

/** 09 Safety toolkit (a sheet over the trip, 4:41). */
export const safetyToolkit = {
  title: 'Safety toolkit',
  intro: 'Help is one tap away. Elena can’t see your phone number.',
  ridePin: `${trip.pin} · Elena entered it at ${trip.times.pickedUp}`,
  trustedContact: `${maya.safety.trustedContact} · ${maya.safety.relation}`,
  report: 'Report a safety issue',
} as const;

/** 10 Chat with Elena (4:26): the first four lines of the one conversation both apps share (`story.chat`). */
export const tripChat = {
  title: elena.name,
  banner: { title: 'Elena arrives in 2 min', detail: elena.plate },
  stamp: 'Today 4:25 PM · Your number stays private',
  lines: chat.slice(0, 4).map((line) => ({ ...line, text: typographic(line.text) })),
  read: 'Read 4:26 PM',
  quickReplies: ['I’m at the corner', 'Thanks!'],
  placeholder: `Message ${elena.first}`,
} as const;

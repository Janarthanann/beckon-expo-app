import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import type { ImageKey } from './images';
import { beckonOne, fare, places, rideOptions, suggestion, trip, usd, wallet, type RideTypeId } from './story';

/**
 * Request a ride (Figma page 2:12, Fri Nov 20 at 4:24–4:25 PM): Maya picks a ride from 11th Ave & E Pine St to SEA Departures, checks
 * the fare, gets the busy-evening notice, confirms her pickup and the payment, saves COMFORT5 (and keeps Standard), and Elena accepts at
 * 4:25. The copy, numbers and links of the 10 screens, built on `story.ts`. The Figma screens are the final source.
 */

/** The status-bar story times: 01–08 at 4:24 PM, 09 Finding your driver and 10 No drivers nearby at 4:25 PM. */
export const rideTimes = { choose: '4:24 PM', finding: '4:25 PM' } as const;

/** Where the screens go. Links to other flows (`/trip`, `/home/pickup`, `/account/one`, `/wallet/add-card`) are theirs. */
export const rideHref = {
  options: '/ride' as Href,
  comfort: '/ride/comfort' as Href,
  xl: '/ride/xl' as Href,
  fare: '/ride/fare' as Href,
  demand: '/ride/demand' as Href,
  pickup: '/ride/pickup' as Href,
  pay: '/ride/pay' as Href,
  promo: '/ride/promo' as Href,
  finding: '/ride/finding' as Href,
  /** 10 No drivers nearby, the alternate branch: long-press Confirm pickup, and the search ends here. */
  findingNone: '/ride/finding?outcome=none' as Href,
  none: '/ride/none' as Href,
  /** Elena accepts (4:25): Your ride 01 Driver assigned, with the Live Bar's Driver on the way pointing at 02 Driver arriving. */
  trip: '/trip' as Href,
  tripArriving: '/trip/arriving' as Href,
  home: '/home' as Href,
  /** Home 04 Move the pickup pin (the pickup card's Edit). */
  movePickup: '/home/pickup' as Href,
  /** Account 05 Beckon One (the fare sheet's "Beckon One: no booking fee"). */
  beckonOne: '/account/one' as Href,
  /** Payment 03 Add card (the payment picker's "Add payment method"). */
  addCard: '/wallet/add-card' as Href,
} as const;

/** What tapping the selected ride shows: Standard's fare breakdown (04), Comfort's (02) and XL's (03) details. */
export const rideDetailsHref: Record<RideTypeId, Href> = { standard: rideHref.fare, comfort: rideHref.comfort, xl: rideHref.xl };

/** COMFORT5 (08): $5 off one Comfort ride until Dec 31, not on Standard: Comfort $46.90 → $41.90. */
export const promo = { code: 'COMFORT5', off: 5, comfortWithCode: 41.9, helper: '$5 off one Comfort ride until Dec 31. Not valid on Standard.' } as const;

/** A ride's price as the screens show it: Comfort is $41.90 once COMFORT5 is applied. */
export function ridePrice(type: RideTypeId, promoApplied = false) {
  return type === 'comfort' && promoApplied ? promo.comfortWithCode : rideOptions[type].price;
}

/** "4 min away · 4:54 PM" (the Ride Option Row's line). */
export const rideEta = (type: RideTypeId) => `${rideOptions[type].away} · ${rideOptions[type].arrival}`;

/** Where the screens put things on the maps, in map points (= Figma points: each map sits at the frame's top left). */
export const rideMap = {
  /** Map · Capitol Hill → SEA: the "4 min" ETA pill beside the route's start (Figma 186, 52, 54 × 26). */
  eta: [213, 65] as [number, number],
  etaLabel: '4 min',
  /** The cars: one on E Pike St (06, 09), one on Broadway and Elena, about to accept from First Hill (09; `elenaAt['4:25']`). */
  carPike: { at: [262, 365] as [number, number], heading: 90 },
  carBroadway: { at: [102, 420] as [number, number], heading: 180 },
  carElena: { at: [28, 576] as [number, number], heading: 57.6 },
  /** 09's search rings round the pickup corner (201, 300): 260 / 170 / 96 across in `bg/brand` at 10%, the 170 outline at 30%. */
  rings: [130, 85, 48] as const,
} as const;

/** The sheets' heights (Figma: each sheet runs from its y to the bottom of the 874pt frame). */
export const sheetHeight = {
  /** 01, 04, 05, 07, 08: the sheet at y 330. */
  options: 544,
  /** 02, 03: y 262. */
  details: 612,
  /** 06: y 606. */
  pickup: 268,
  /** 09: y 470. */
  finding: 404,
  /** 10: y 404. */
  none: 470,
} as const;

/** 01 Ride options (and the sheet under 04, 05, 07, 08). */
export const chooseRide = {
  title: 'Choose a ride',
  detail: `To SEA · Departures · ${trip.distance} · ${trip.duration}`,
  /** The Ask Beckon line (Figma breaks it after "4:30."). */
  ai: suggestion.aiLine.replace('4:30. ', '4:30.\n'),
  types: ['standard', 'comfort', 'xl'] as RideTypeId[],
} as const;

type Feature = { icon: IconName; title: string; detail: string };
type Details = { seats: string; photo: ImageKey; photoLabel: string; features: Feature[]; note: string; noteAsk?: boolean };

/** 02 Comfort details and 03 XL details: the ride's header, a photo, three features and a note. */
export const rideDetails: Record<'comfort' | 'xl', Details> = {
  comfort: {
    seats: `${rideOptions.comfort.seats} seats · ${rideEta('comfort')}`,
    photo: 'photoBackSeat',
    photoLabel: 'A roomy back seat',
    features: [
      { icon: 'armchair', title: 'Extra legroom', detail: 'Newer cars with roomy back seats' },
      { icon: 'star', title: 'Top-rated drivers', detail: 'Drivers rated 4.9 and up' },
      { icon: 'speaker-simple-x', title: 'Quiet ride on request', detail: 'Your driver keeps the chat to a minimum' },
    ],
    note: `${beckonOne.name} price: ${usd(42.21)} (10% off Comfort)`,
  },
  xl: {
    seats: `${rideOptions.xl.seats} seats · ${rideEta('xl')}`,
    photo: 'photoTravelerSuitcase',
    photoLabel: 'A traveller with a roller suitcase',
    features: [
      { icon: 'users-three', title: 'Room for 6', detail: 'Bigger cars for groups' },
      { icon: 'suitcase', title: 'Space for luggage', detail: 'Fits 6 riders and their bags' },
      { icon: 'van', title: 'SUVs and minivans', detail: 'Sliding doors on most cars' },
    ],
    note: `Just you and 2 bags? Standard fits them for ${usd(rideOptions.standard.price)}.`,
    noteAsk: true,
  },
};

/** 04 Fare breakdown (a sheet over 01): Standard's $38.20. */
export const fareSheet = {
  title: 'Fare breakdown',
  body: `Standard · ${places.pickup.name} → SEA · Departures`,
  lines: fare.lines.map((l) => ({ label: l.label, value: usd(l.value) })),
  total: usd(fare.total),
  note: 'Your price is locked when you confirm. It includes the SEA airport fee; adding a stop or changing the destination updates it.',
  one: `${beckonOne.name}: no booking fee`,
} as const;

/** 05 Higher demand notice (an alert over 01, 4:24): busy, the price is locked on confirm. */
export const demand = {
  title: 'It’s busy right now',
  message: 'Lots of riders are heading to SEA. Fares are a little higher than usual, and your price is locked when you confirm.',
  /** "Continue · $38.20" */
  continue: (price: number) => `Continue · ${usd(price)}`,
  notNow: 'Not now',
} as const;

/** 06 Confirm pickup. */
export const confirmPickup = {
  title: 'Confirm your pickup',
  detail: 'Drag the map to move the pin',
  place: places.pickup.name,
  placeDetail: places.pickup.detail,
  edit: 'Edit',
  button: 'Confirm pickup',
} as const;

/** The payment methods the picker (07) and the Confirm Bar show: the method and its profile. */
export type RidePayMethod = 'card' | 'travel' | 'applePay' | 'business';
export const payMethods: Record<RidePayMethod, { title: string; profile: string; subtitle: string }> = {
  card: { title: wallet.cards[0].label, profile: 'Personal', subtitle: 'Personal' },
  travel: { title: wallet.cards[1].label, profile: 'Personal', subtitle: 'Personal' },
  applePay: { title: wallet.applePay.label, profile: 'Personal', subtitle: wallet.applePay.detail },
  business: { title: wallet.business.label, profile: 'Business', subtitle: wallet.business.detail },
};

/** 07 Payment picker (a sheet over 01). */
export const paySheet = {
  title: 'Pay with',
  /** "Standard · $38.20, charged after drop-off" */
  body: (name: string, price: number) => `${name} · ${usd(price)}, charged after drop-off`,
  /** "Use Beckon Cash · $25.00" */
  cash: (balance: number) => `Use Beckon Cash · ${usd(balance)}`,
  promo: 'Promo code',
  promoAdd: 'Add',
  add: 'Add payment method',
} as const;

/** 08 Promo code (a sheet over 01, the keyboard up): Maya saves COMFORT5 and keeps Standard. */
export const promoSheet = {
  title: 'Promo code',
  body: 'Codes you add are saved to your Wallet.',
  label: 'Code',
  save: 'Save code',
  /** "Switch to Comfort · $41.90" */
  switch: `Switch to Comfort · ${usd(promo.comfortWithCode)}`,
} as const;

/** 09 Finding your driver (4:25): usually under a minute; Elena accepts. */
export const finding = {
  title: 'Finding your driver',
  /** "Standard · usually under a minute right now" */
  detail: (name: string) => `${name} · usually under a minute right now`,
  /** Figma's Progress Bar: 35%. */
  progress: 0.35,
  pickup: { place: places.pickup.name, detail: 'Pickup', time: trip.times.here },
  destination: { place: 'SEA · Departures', detail: 'Upper Drive', time: trip.times.dropOff },
  /** "Standard · $38.20" */
  summary: (name: string, price: number) => `${name} · ${usd(price)}`,
  cancel: 'Cancel request',
  /** How long the search runs before Elena accepts (or, on the alternate branch, comes back empty). */
  searchMs: 3200,
} as const;

/** 10 No drivers nearby (4:25, the alternate branch): Standard is busy, nothing charged, Comfort offered. */
export const noDrivers = {
  title: 'No drivers nearby',
  body: 'Every Standard driver near Capitol Hill is busy right now. You haven’t been charged.',
  request: 'Request Comfort',
  retry: 'Try Standard again',
} as const;

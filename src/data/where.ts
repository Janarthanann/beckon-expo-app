import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import type { PlaceType } from '@/components/Request';
import { places, seaResults, suggestion, trip } from './story';

/**
 * Where to (Figma page 2:11, Fri Nov 20 at 4:24 PM): Maya picks SEA Departures. 01 Where to, 02 Typing
 * "SEA", 03 Results, 04 Choose on map, 05 Add a stop, 06 Saved places, 07 Airport details (Departures, Upper Drive), 08 Schedule (Mon
 * Nov 30 · 8:40 AM), 09 No results ("Lakeline Studoi") and 10 Recent searches. The copy, numbers and links of the 10 screens, built on
 * `story.ts`; the Figma screens are the final source.
 */

/** The status-bar story time of every Where to screen. */
export const whereTime = '4:24 PM';

/** Where the screens go. `/ride` (Ride options) and `/schedule` (Schedule & share 01) are the next flows'. */
export const whereHref = {
  where: '/where' as Href,
  typing: '/where/typing' as Href,
  results: '/where/results' as Href,
  map: '/where/map' as Href,
  stop: '/where/stop' as Href,
  saved: '/where/saved' as Href,
  airport: '/where/airport' as Href,
  /** 07 with Arrivals (Lower Drive) picked: the SEA Arrivals result. */
  airportArrivals: '/where/airport?level=arrivals' as Href,
  schedule: '/where/schedule' as Href,
  none: '/where/none' as Href,
  recent: '/where/recent' as Href,
  /** Home 04 Move the pickup pin ("From 11th Ave & E Pine St"). */
  pickup: '/home/pickup' as Href,
  /** Home 05 Notifications (Maya's photo, as on Home). */
  notifications: '/home/notifications' as Href,
  /** Request a ride 01 Ride options (07's "Choose a ride"). */
  ride: '/ride' as Href,
  /** Schedule & share 01 Schedule a ride (08's "Set pickup time"). */
  scheduleRide: '/schedule' as Href,
} as const;

/** A search screen with its query: typing (02), results (03) or no results (09). */
export const searchHref = (screen: 'typing' | 'results' | 'none', q: string) => ({ pathname: `/where/${screen}`, params: { q } }) as unknown as Href;

/** A place as the Where to rows draw it (Figma `Place Row`: Type, glyph, title, subtitle, distance). */
export type WherePlace = {
  id: string;
  type: PlaceType;
  /** The glyph when it isn't the type's own (search results show `map-pin`, saved spots `bookmark-simple`). */
  icon?: IconName;
  title: string;
  subtitle: string;
  distance?: string;
  /** Where tapping it goes; places whose ride isn't designed only answer the tap. */
  href?: Href;
  /** Extra words it's found by. */
  keywords?: string;
};

const SEA = 'Seattle-Tacoma Airport';
const [, , college, museum, aquarium, center] = seaResults;

/** Every place the search knows (the canon's places and "SEA" results), distances from home. */
export const wherePlaces = {
  seaDepartures: { id: 'sea-departures', type: 'airport', title: SEA, subtitle: 'SEA · Departures, Upper Drive', distance: trip.distance, href: whereHref.airport, keywords: 'sea sea-tac seatac airport departures' },
  seaArrivals: { id: 'sea-arrivals', type: 'airport', title: SEA, subtitle: 'SEA · Arrivals, Lower Drive', distance: trip.distance, href: whereHref.airportArrivals, keywords: 'sea sea-tac seatac airport arrivals' },
  college: { id: 'college', type: 'recent', icon: 'map-pin', title: college.name, subtitle: college.address ?? '', distance: college.distance },
  museum: { id: 'museum', type: 'recent', icon: 'map-pin', title: museum.name, subtitle: museum.address ?? '', distance: museum.distance },
  aquarium: { id: 'aquarium', type: 'recent', icon: 'map-pin', title: aquarium.name, subtitle: aquarium.address ?? '', distance: aquarium.distance },
  center: { id: 'center', type: 'recent', icon: 'map-pin', title: center.name, subtitle: center.address ?? '', distance: center.distance },
  pikePlace: { id: 'pike-place', type: 'recent', title: places.pikePlace.name, subtitle: places.pikePlace.address, distance: places.pikePlace.distance },
  kingStreet: { id: 'king-street', type: 'recent', title: places.kingStreet.name, subtitle: places.kingStreet.address, distance: places.kingStreet.distance },
  volunteerPark: { id: 'volunteer-park', type: 'recent', title: places.volunteerPark.name, subtitle: places.volunteerPark.address, distance: places.volunteerPark.distance },
  calAnderson: { id: 'cal-anderson', type: 'recent', title: places.calAnderson.name, subtitle: places.calAnderson.address, distance: places.calAnderson.distance },
  home: { id: 'home', type: 'home', title: places.home.name, subtitle: places.home.address },
  work: { id: 'work', type: 'work', title: places.work.name, subtitle: places.work.address },
  /** Work, by its name (09's "Did you mean"). */
  lakeline: { id: 'lakeline', type: 'work', title: 'Lakeline Studio', subtitle: `Work · ${places.work.address}`, distance: places.work.distance, keywords: 'work office' },
} satisfies Record<string, WherePlace>;

const P = wherePlaces;

/** What the search finds for a query: the airport's two levels, then places (nearest first). Home and Work are found by name. */
export function searchPlaces(query: string): { airport: WherePlace[]; places: WherePlace[] } {
  const q = query.trim().toLowerCase();
  if (!q) return { airport: [], places: [] };
  const hit = (p: WherePlace) => `${p.title} ${p.subtitle} ${p.keywords ?? ''}`.toLowerCase().includes(q);
  const miles = (p: WherePlace) => parseFloat(p.distance ?? '99');
  const pool: WherePlace[] = [P.college, P.museum, P.aquarium, P.center, P.pikePlace, P.kingStreet, P.volunteerPark, P.calAnderson, P.lakeline, P.home, P.work];
  return { airport: [P.seaDepartures, P.seaArrivals].filter(hit), places: pool.filter(hit).sort((a, b) => miles(a) - miles(b)) };
}

/** 02's suggestions while typing: Figma's four for "SEA" (both airport levels, Seattle Central College, Seattle Center), else the top 4. */
export function typingSuggestions(query: string): WherePlace[] {
  const q = query.trim().toLowerCase();
  if (q.length > 0 && 'sea'.startsWith(q)) return [P.seaDepartures, P.seaArrivals, P.college, P.center];
  const found = searchPlaces(query);
  return [...found.airport, ...found.places].slice(0, 4);
}

/** 09's "Did you mean": Lakeline Studio for a misspelt "Lakeline…". */
export function didYouMean(query: string): WherePlace | null {
  return query.trim().toLowerCase().startsWith('lak') ? P.lakeline : null;
}

/** 01 Where to: the saved places (Home, Work), the suggestion and three recent places. */
export const whereCopy = {
  saved: [
    { icon: 'house', title: places.home.name, subtitle: '1123 E Pine St' },
    { icon: 'briefcase', title: places.work.name, subtitle: 'Westlake Ave N' },
  ] satisfies { icon: IconName; title: string; subtitle: string }[],
  suggestion,
  recent: 'Recent',
  seeAll: 'See all',
  recentPlaces: [P.pikePlace, P.kingStreet, P.volunteerPark] as WherePlace[],
} as const;

/** 02 Typing and 10 Recent searches (one live screen). */
export const searchCopy = {
  placeholder: 'Where to?',
  cancel: 'Cancel',
  from: `From ${places.pickup.name}`,
  recent: 'Recent',
  clear: 'Clear',
  recentSearches: [P.pikePlace, P.kingStreet, P.volunteerPark, P.calAnderson] as WherePlace[],
  /** The story's query (02, 03). */
  story: 'SEA',
} as const;

/** 03 Results and 09 No results. */
export const resultsCopy = {
  airport: 'Airport',
  places: 'Places',
  chooseOnMap: 'Choose on map',
  /** 09: the misspelt query, its message and the suggestion. */
  noneQuery: 'Lakeline Studoi',
  noneTitle: (q: string) => `No places match “${q}”`,
  noneBody: 'Check the spelling, or try a street address.',
  didYouMean: 'Did you mean',
} as const;

/** 04 Choose on map: the drop-off pin on SEA Departures with its "26 min" ETA. */
export const mapCopy = {
  hint: 'Move the map to set your drop-off',
  kicker: 'Drop-off',
  place: P.seaDepartures as WherePlace,
  eta: trip.duration,
  action: 'Set drop-off',
} as const;

/** 05 Add a stop ("Your route"). */
export const stopCopy = {
  title: 'Your route',
  pickup: places.pickup.name,
  stop: 'Add a stop',
  destination: 'SEA · Departures',
  note: 'A stop can change your fare and arrival time.',
  suggested: 'Suggested stops',
  suggestions: [P.kingStreet, P.pikePlace] as WherePlace[],
  action: 'Done',
} as const;

/** 06 Saved places. */
export const savedCopy = {
  title: 'Saved places',
  homeWork: [P.home, P.work] as WherePlace[],
  saved: 'Saved',
  savedPlaces: [P.seaDepartures, { ...P.calAnderson, icon: 'bookmark-simple' }, { ...P.volunteerPark, icon: 'bookmark-simple' }] as WherePlace[],
  add: 'Add a place',
} as const;

export type AirportLevel = 'departures' | 'arrivals';

/** 07 Airport details: Departures (Upper Drive) by default; Arrivals (Lower Drive) when the Arrivals result was picked. */
export const airportCopy = {
  title: SEA,
  detail: `SEA · ${trip.distance} · about ${trip.duration}`,
  levels: {
    departures: { short: 'Departures', long: 'Departures · Upper Drive', icon: 'airplane-takeoff', curb: places.seaDepartures.detail },
    arrivals: { short: 'Arrivals', long: 'Arrivals · Lower Drive', icon: 'airplane-landing', curb: 'Arrivals curb' },
  } satisfies Record<AirportLevel, { short: string; long: string; icon: IconName; curb: string }>,
  dropOff: 'Drop-off',
  arriveBy: 'Arrive by',
  arrival: trip.times.dropOff,
  bags: 'Bags',
  bagCount: String(trip.bags),
  action: 'Choose a ride',
} as const;

/**
 * 08 Schedule: November 2026 (Nov 1 is a Sunday; today is Fri Nov 20), Maya's usual Monday ride on Mon Nov 30 at 8:40 AM with a
 * 10-minute pickup window.
 */
export const scheduleCopy = {
  title: 'Schedule a ride',
  month: 'November 2026',
  weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  days: 30,
  today: 20,
  /** The month starts on a Sunday (column 0). */
  firstColumn: 0,
  pickupTime: 'Pickup time',
  initial: { day: 30, hour: 8, minute: 40, pm: false },
  action: 'Set pickup time',
} as const;

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const clock = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;

/** "Mon, Nov 30 · 8:40 AM" and "Pickup window 8:40–8:50 AM" for a November day and time. */
export function scheduleSummary(day: number, hour: number, minute: number, pm: boolean) {
  const dow = DOW[(scheduleCopy.firstColumn + day - 1) % 7];
  const end = minute + 10;
  const endHour = end >= 60 ? (hour % 12) + 1 : hour;
  const endMinute = end % 60;
  // 11:50 AM → 12:00 PM: the window's end turns over to the other half of the day.
  const endPm = hour === 11 && endHour === 12 ? !pm : pm;
  const ampm = (p: boolean) => (p ? 'PM' : 'AM');
  const window = endPm === pm ? `${clock(hour, minute)}–${clock(endHour, endMinute)} ${ampm(pm)}` : `${clock(hour, minute)} ${ampm(pm)}–${clock(endHour, endMinute)} ${ampm(endPm)}`;
  return { title: `${dow}, Nov ${day} · ${clock(hour, minute)} ${ampm(pm)}`, subtitle: `Pickup window ${window}` };
}

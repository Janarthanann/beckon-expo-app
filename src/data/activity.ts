import type { Href } from 'expo-router';
import { maya } from './profile';
import { people, places, thursday, today, trips, usd, type TripRecord } from './story';

/**
 * Activity (Figma page 18054:23; Light 18091:12596 … 18091:17409, Dark 18091:17582 … 18091:17719): Friday, November 20, 5:41–5:45 PM,
 * Maya at the SEA gate. 01 her rides (upcoming Sun, Nov 29 and Mon, Nov 30; past from today's SEA trip back to Wed, Nov 11); 02–05
 * Thursday's Work → Home with Daniel Cho (the trip, its receipt, the umbrella she left on the back seat, and rating it 5★ at 5:45);
 * 06 the tab with no trips yet. The copy, numbers and links of the 6 screens.
 */

/** Each screen's story time (the Figma status bars). The app's status bar shows the device's time. */
export const activityTimes = { activity: '5:41 PM', trip: '5:42 PM', receipt: '5:42 PM', lost: '5:44 PM', rate: '5:45 PM', empty: '5:41 PM' } as const;

/** The flow's routes, and the screens around it it opens. */
export const activityHref = {
  activity: '/activity' as Href,
  trip: '/activity/trip' as Href,
  receipt: '/activity/receipt' as Href,
  lost: '/activity/lost' as Href,
  rate: '/activity/rate' as Href,
  empty: '/activity/empty' as Href,
  /** Today's SEA trip: its receipt is Your ride 08. */
  seaReceipt: '/trip/receipt' as Href,
  /** 06 "Book a ride": the "Where to?" search. */
  whereTo: '/where' as Href,
} as const;

// ——— 01 Activity (5:41) —————————————————————————————————————————————————————————————————————————————————————————————————————————

export const activityCopy = {
  kicker: today.date,
  title: 'Activity',
  search: 'Search trips',
  upcoming: 'Upcoming',
  past: 'Past',
  seeAll: 'See all',
} as const;

export type PastRow = { id: string; when: string; route: string; price: string; status?: string; href?: Href };

const pastRow = (t: TripRecord, href?: Href): PastRow => ({
  id: t.id,
  when: t.when,
  route: `${t.from} → ${t.to} · ${t.type}`,
  price: t.price,
  // Figma shows a status chip only where it says something: "Business" (Thursday, billed to Lakeline Studio) and "Split" (with Jordan).
  status: t.note === 'Business' || t.note === 'Split' ? t.note : undefined,
  href,
});

const trip = (id: string) => trips.find((t) => t.id === id)!;

/**
 * Past, newest first (Figma 01: today's SEA trip, then Thu, Tue, Sat 10:12 PM and Wed; the cancelled 9:55 PM ride isn't listed).
 * Thursday opens its trip (02); today's opens Your ride's receipt; the others have no designed screen.
 */
export const pastRows: PastRow[] = [
  pastRow(trip('today'), activityHref.seaReceipt),
  pastRow(trip('thu'), activityHref.trip),
  pastRow(trip('tue')),
  pastRow(trip('sat')),
  pastRow(trip('wed')),
];

// ——— 02 Trip detail (5:42) ———————————————————————————————————————————————————————————————————————————————————————————————————————

export const tripCopy = {
  title: 'Thu, Nov 19',
  share: 'Share',
  heading: 'Work → Home',
  price: usd(thursday.total),
  meta: `Comfort · ${thursday.distance} · ${thursday.duration} · Business`,
  pickup: { place: places.work.address, detail: 'Work · Lakeline Studio', time: thursday.times.start },
  destination: { place: places.home.address, detail: places.home.name, time: thursday.times.end },
  driver: { name: people.daniel.name, initials: people.daniel.initials, meta: '4.95 · Black hybrid sedan · BHT 6620' },
  receipt: 'Receipt',
  lost: 'Lost an item',
  help: 'Get help',
  rate: 'Rate ride',
} as const;

// ——— 03 Receipt (5:42) ——————————————————————————————————————————————————————————————————————————————————————————————————————————

const fareLabel = (label: string) => (label === 'Distance' ? `Distance · ${thursday.distance}` : label === 'Time' ? `Time · ${thursday.duration}` : label);

export const receiptCopy = {
  title: 'Receipt',
  share: 'Share',
  thanks: `Thanks for riding, ${maya.first}`,
  when: 'Thu, Nov 19, 2026 · 6:42 PM',
  total: usd(thursday.total),
  summary: `Comfort · Work → Home · ${people.daniel.name}`,
  /** Base fare $3.20 + Distance · 1.4 mi $4.90 + Time · 13 min $6.50 + Higher demand $4.80 + Booking fee $2.00 = $21.40. */
  lines: thursday.fare.map((l) => ({ label: fareLabel(l.label), value: usd(l.value) })),
  payment: { label: 'Lakeline Studio · Business', at: thursday.times.receipt },
  download: 'Download PDF',
  email: 'Email receipt',
} as const;

// ——— 04 Lost item (5:44) —————————————————————————————————————————————————————————————————————————————————————————————————————————

export const lostCopy = {
  title: 'Lost item',
  heading: 'What did you leave behind?',
  meta: 'Thu, Nov 19 · Work → Home · Daniel Cho',
  items: ['Umbrella', 'Phone', 'Wallet', 'Keys', 'Bag', 'Laptop', 'Other'],
  describe: { label: 'Describe it', value: 'Black compact umbrella, back seat' },
  phone: { label: 'Best number to reach you', value: maya.phone, helper: 'Daniel sees a masked number, never your real one.' },
  how: { title: 'We’ll message Daniel for you', body: 'If he has it, you’ll pick a time and place to get it back.' },
  action: 'Send to Daniel',
} as const;

// ——— 05 Rate a past trip (5:45) ——————————————————————————————————————————————————————————————————————————————————————————————————

export const rateCopy = {
  title: 'Rate your ride',
  initials: people.daniel.initials,
  heading: 'How was your ride with Daniel?',
  meta: 'Thu, Nov 19 · Work → Home · Comfort',
  stars: thursday.rating.stars,
  compliments: ['Smooth driving', 'Clean car', 'On time', 'Great conversation'],
  /** Maya's picks: Smooth driving and Clean car. */
  selected: thursday.rating.compliments,
  note: { label: 'Note for Daniel', placeholder: 'Add a note (optional)' },
  problem: 'Something wrong with this trip?',
  action: 'Submit rating',
} as const;

// ——— 06 Empty (5:41) —————————————————————————————————————————————————————————————————————————————————————————————————————————————

export const emptyCopy = { title: 'No trips yet', body: 'Your rides and receipts show up here.', action: 'Book a ride' } as const;

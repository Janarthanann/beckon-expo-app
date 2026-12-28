import type { Href } from 'expo-router';
import { maya } from './profile';
import { beckonOne, people, trips, usd, wallet } from './story';

/** Today's SEA trip as the rider's lists name it, "Home → SEA Departures" (Activity 01, Receipts and Tips). */
const todaysTrip = trips.find((t) => t.id === 'today')!;
const todaysRoute = `${todaysTrip.from} → ${todaysTrip.to}`;

/**
 * Payment (Figma page 2:13, Fri Nov 20 at 5:12–5:18 PM, at SEA): Maya's wallet after the drop-off. She checks her methods, adds a
 * Travel card •• 6120 (5:13), looks at the Lakeline Studio profile and Beckon Cash ($25.00, from a gift card), her promo codes and
 * November's receipts, splits the Sat Nov 14 Pike Place ride with Jordan (5:16), has a $25.00 top-up on Card •• 4417 declined (5:17)
 * and checks her tips (5:18). The copy, numbers and links of the 10 screens, built on `story.ts`. The Figma screens are the final source.
 */

/** The status-bar story times, 01 to 10. */
export const walletTimes = ['5:12 PM', '5:12 PM', '5:13 PM', '5:13 PM', '5:14 PM', '5:14 PM', '5:15 PM', '5:16 PM', '5:17 PM', '5:18 PM'] as const;

/** Where the screens go. Links to other flows (`/trip/receipt`, `/activity/…`, `/account/one`) are theirs. */
export const walletHref = {
  wallet: '/wallet' as Href,
  methods: '/wallet/methods' as Href,
  addCard: '/wallet/add-card' as Href,
  business: '/wallet/business' as Href,
  cash: '/wallet/cash' as Href,
  promos: '/wallet/promos' as Href,
  receipts: '/wallet/receipts' as Href,
  split: '/wallet/split' as Href,
  failed: '/wallet/failed' as Href,
  tips: '/wallet/tips' as Href,
  /** Your ride 08 Receipt: today's SEA trip, $44.20. */
  todayReceipt: '/trip/receipt' as Href,
  /** Activity 03 Receipt and 02 Trip detail: Thursday's Work → Home, $21.40 to Lakeline Studio. */
  thursdayReceipt: '/activity/receipt' as Href,
  thursdayTrip: '/activity/trip' as Href,
  /** Account 05 Beckon One. */
  beckonOne: '/account/one' as Href,
} as const;

/** The payment rows' copy (Figma Payment Row: Card, Apple Pay, Business; the Travel card once it's added). */
export const methods = {
  card: { title: wallet.cards[0].label, subtitle: 'Personal · Default' },
  travel: { title: wallet.cards[1].label, subtitle: `Personal · ${wallet.cards[1].detail.split(' · ')[0]}` },
  applePay: { title: wallet.applePay.label, subtitle: wallet.applePay.detail },
  business: { title: wallet.business.label, subtitle: wallet.business.detail },
} as const;

/** 01 Wallet (the tab root, 5:12 PM). */
export const walletHome = {
  title: 'Wallet',
  add: 'Add a payment method',
  cash: { label: 'Beckon Cash', detail: 'Gift card balance · never expires', add: 'Add funds' },
  methods: 'Payment methods',
  more: { promos: 'Promo codes', receipts: 'Receipts', tips: 'Tips' },
} as const;

/** 02 Payment methods (5:12 PM). */
export const methodsScreen = {
  title: 'Payment methods',
  personal: 'Personal',
  business: 'Business',
  cash: 'Beckon Cash',
  balance: 'Balance',
  add: 'Add payment method',
  note: `Rides are charged to your default method after drop-off. Business rides go on ${wallet.business.label}’s monthly statement.`,
} as const;

/** 03 Add card (5:13 PM): the Travel card •• 6120, exp 08/29, ZIP 98122. */
export const addCard = {
  title: 'Add card',
  preview: { label: 'Travel card', number: '•••• 6120', name: maya.name, expires: '08/29' },
  name: { label: 'Name on card', value: maya.name },
  number: { label: 'Card number', value: '•••• •••• •••• 6120' },
  expires: { label: 'Expires', value: '08/29' },
  code: { label: 'Security code', value: '•••' },
  zip: { label: 'ZIP code', placeholder: '98122' },
  secure: 'Your card details are encrypted.',
  button: 'Add card',
} as const;

/** 04 Business profile (5:13 PM): Lakeline Studio, monthly statement, expense note on; one business ride this month. */
export const businessScreen = {
  title: 'Business profile',
  name: wallet.business.label,
  /** "UX researcher" everywhere, Account 04 included. */
  who: maya.business.title,
  photoLabel: 'The Lakeline Studio office',
  payment: { label: 'Payment', value: 'Monthly statement' },
  receipts: { label: 'Receipts', value: maya.email },
  note: 'Ask for an expense note',
  month: 'This month',
  monthTotal: `1 ride · ${usd(21.4)}`,
  ride: { when: 'Thu, Nov 19 · 6:42 PM', route: 'Work → Home · Comfort · Business', price: usd(21.4) },
  sees: `${wallet.business.label} sees the date, route and fare of business rides only.`,
} as const;

/** 05 Beckon Cash (5:14 PM): $25.00 from a gift card redeemed Mon, Nov 2. */
export const cashScreen = {
  title: 'Beckon Cash',
  label: 'Available balance',
  detail: 'From a gift card · never expires',
  add: 'Add funds',
  redeem: 'Redeem gift card',
  first: 'Use Beckon Cash first',
  reload: { label: 'Auto-reload', value: 'Off' },
  activity: 'Activity',
  gift: { label: 'Gift card · Mon, Nov 2', value: `+${usd(25)}` },
  /** After 09's "Add $25.00 with Apple Pay" (an app addition: the top-up the decline offered). */
  applePay: { label: 'Apple Pay · Today', value: `+${usd(25)}` },
  note: 'Beckon Cash pays for rides and tips. It can’t be cashed out.',
} as const;

/** 06 Promo codes (5:14 PM): COMFORT5 (added today), the Beckon One offer, RAINYDAY (expired). */
export const promosScreen = {
  title: 'Promo codes',
  input: { label: 'Add a code', placeholder: 'Enter a promo code', button: 'Add' },
  available: 'Available',
  offer: 'Offer for you',
  used: 'Used and expired',
  comfort5: { code: 'COMFORT5', detail: '$5 off one Comfort ride', meta: 'Added today · until Dec 31', chip: 'Comfort' },
  rainyday: { code: 'RAINYDAY', detail: '$4 off one ride', meta: 'Expired Nov 1' },
  one: { title: beckonOne.name, subtitle: beckonOne.short, amount: beckonOne.price, period: beckonOne.period, badge: 'Cancel anytime' },
} as const;

export type ReceiptProfile = 'Personal' | 'Business';
export type Receipt = { id: string; when: string; route: string; price: number; profile: ReceiptProfile };

/** 07 Receipts (5:15 PM): November, 5 rides · $115.65. */
export const receiptsScreen = {
  title: 'Receipts',
  segments: ['All', 'Personal', 'Business'] as string[],
  month: 'November',
  note: `Receipts are emailed to ${maya.email}.\nBusiness rides also go on ${wallet.business.label}’s statement.`,
  /** The Sat Nov 14 ride after 08's request: its chip reads "Split" (as Activity's). */
  split: 'Split',
  sent: `Request sent to ${people.jordan.first}`,
  rows: [
    { id: 'today', when: 'Today · 4:28 PM', route: `${todaysRoute} · ${todaysTrip.type}`, price: 44.2, profile: 'Personal' },
    { id: 'thu', when: 'Thu, Nov 19 · 6:42 PM', route: 'Work → Home · Comfort', price: 21.4, profile: 'Business' },
    { id: 'tue', when: 'Tue, Nov 17 · 8:51 AM', route: 'Home → Work · Standard', price: 16.85, profile: 'Personal' },
    { id: 'sat', when: 'Sat, Nov 14 · 10:12 PM', route: 'Pike Place Market → Home · Standard', price: 14.3, profile: 'Personal' },
    { id: 'wed', when: 'Wed, Nov 11 · 7:05 PM', route: 'King Street Station → Home · Standard', price: 18.9, profile: 'Personal' },
  ] as Receipt[],
} as const;

/** "5 rides · $115.65" (Business: "1 ride · $21.40"). */
export function receiptsTotal(rows: readonly Receipt[]) {
  const sum = rows.reduce((t, r) => t + r.price, 0);
  return `${rows.length} ride${rows.length === 1 ? '' : 's'} · ${usd(sum)}`;
}

/** 08 Split fare (5:16 PM): the Sat Nov 14 Pike Place ride, $14.30, $7.15 each with Jordan. */
export const splitScreen = {
  title: 'Split fare',
  ride: 'Ride',
  row: { when: 'Sat, Nov 14 · 10:12 PM', route: 'Pike Place Market → Home · Standard', price: wallet.splitFare.total, status: 'Paid' },
  with: 'Split with',
  jordan: { name: people.jordan.name, detail: 'Brother · trusted contact' },
  addSomeone: 'Add someone',
  you: 'You pay',
  them: `${people.jordan.first} pays`,
  total: 'Ride total',
  note: `We’ll text ${people.jordan.first} to pay his share.\nWhen he accepts, ${usd(wallet.splitFare.each)} goes back to your card.`,
  /** With Jordan unticked, only Maya pays. */
  alone: 'Pick someone to split with',
  button: `Send request to ${people.jordan.first}`,
} as const;

/** 09 Payment failed (5:17 PM, a sheet over Beckon Cash): the $25.00 top-up on Card •• 4417 is declined at the airport. */
export const failedSheet = {
  title: 'Payment failed',
  body: `Your bank declined ${usd(25)} from ${wallet.cards[0].label}, so nothing was added to Beckon Cash.`,
  banner: { title: 'Traveling today?', detail: wallet.declined.why + '.' },
  applePay: `Add ${usd(25)} with ${wallet.declined.offer}`,
  retry: `Try ${wallet.cards[0].label} again`,
} as const;

/** 10 Tips (5:18 PM): $6 by default; ask after each ride and remember the last tip are on. */
export const tipsScreen = {
  title: 'Tips',
  intro: 'Tips go to your driver in full. Your default is ready when you rate a ride.',
  default: 'Default tip',
  options: ['$3', '$5', '$6', 'Custom'] as string[],
  ask: 'Ask me to tip after each ride',
  remember: 'Remember my last tip',
  last: 'Last tip',
  lastTip: { name: people.elena.name, detail: `Today · 4:55 PM · ${todaysRoute}`, amount: usd(wallet.tips.default) },
  note: `You can add or change a tip for up to ${wallet.tips.changeWindow} after a ride.`,
} as const;

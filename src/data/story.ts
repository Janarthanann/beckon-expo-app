import type { ImageKey } from './images';

/**
 * The story behind every screen, as data, so both apps tell one connected story: Friday, November 20, 2026 in Seattle, WA (47°F with
 * light rain), the Friday before Thanksgiving week. Maya Okafor rides from home on Capitol Hill to Seattle-Tacoma Airport for a 6:40 PM
 * flight; Elena Ruiz drives her. Every name, price and time on screen comes from here (or from the flow's own data file, which builds on
 * it). Money is in US dollars, written as on screen. The Figma screens
 * are the final source for copy; where a screen and this file disagree, follow the screen and log it.
 */

/** "$38.20" (negative: "−$5.00"). */
export const usd = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// ——— Time ————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————

/** Today, and the story times the screens show in their status bar. */
export const today = {
  date: 'Friday, November 20',
  short: 'Fri, Nov 20',
  year: 2026,
  city: 'Seattle, WA',
  weather: '47°F, light rain',
  note: 'The Friday before Thanksgiving week: a busy evening for the airport.',
  /** Home's default story time (Home 01, the Face ID lock). */
  home: '4:24 PM',
} as const;

/**
 * The story times of each part of the day (Figma status bars): Launch 4:19, Auth 4:20–4:22, Face ID lock 4:24, Home 4:24; the ride
 * 4:24–4:56; Payment 5:12–5:18 PM at SEA; Activity 5:41–5:45 PM at the gate; Ask Beckon 4:22–4:24 (the SEA plan) and 12:48–12:52 PM
 * (at home, after booking the return at 12:41); Account 2:06–2:20 PM; Onboarding Sun, Nov 8, 8:12–8:21 PM. The driver: sign-in check
 * 10:31–10:35 AM, break 3:30–4:18, Go online 4:18–4:19, the request 4:25, the SEA queue 4:57, Today 4:58.
 */
export const storyTimes = {
  launch: '4:19',
  auth: ['4:20', '4:22'],
  lock: '4:24',
  home: '4:24',
  payment: ['5:12 PM', '5:18 PM'],
  activity: ['5:41 PM', '5:45 PM'],
  askPlan: ['4:22', '4:24'],
  askHome: ['12:48 PM', '12:52 PM'],
  account: ['2:06 PM', '2:20 PM'],
  onboarding: { day: 'Sun, Nov 8', times: ['8:12 PM', '8:21 PM'] },
  driver: { signIn: ['10:31 AM', '10:35 AM'], break: '3:54 PM', goOnline: '4:18 PM', waiting: '4:21 PM', request: '4:25 PM', queue: '4:57 PM', today: '4:58 PM' },
} as const;

// ——— People ——————————————————————————————————————————————————————————————————————————————————————————————————————————————————————

export type PersonId = 'maya' | 'elena' | 'jordan' | 'daniel' | 'priya' | 'ines' | 'marcus' | 'jess' | 'walt';
export type Person = { id: PersonId; name: string; first: string; initials: string; photo?: ImageKey; note?: string };

/**
 * Everyone in the story. Maya and Elena have their phones' details in `profile.ts`. Daniel Cho (Thursday's driver) has no photo: his
 * avatar is the initials "DC". Elena's earlier riders: Priya (1:31 PM; also today's reviewer), Ines, Marcus and Jess; Walt reviewed her on
 * Thursday.
 */
export const people: Record<PersonId, Person> = {
  maya: { id: 'maya', name: 'Maya Okafor', first: 'Maya', initials: 'MO', photo: 'avatarMaya', note: 'The rider, 29, UX researcher at Lakeline Studio' },
  elena: { id: 'elena', name: 'Elena Ruiz', first: 'Elena', initials: 'ER', photo: 'avatarElena', note: 'The driver' },
  jordan: { id: 'jordan', name: 'Jordan Okafor', first: 'Jordan', initials: 'JO', photo: 'avatarJordan', note: "Maya's brother and trusted contact, (206) 555-0139" },
  daniel: { id: 'daniel', name: 'Daniel Cho', first: 'Daniel', initials: 'DC', note: "Thursday's driver, ★ 4.95, Black hybrid sedan · BHT 6620" },
  priya: { id: 'priya', name: 'Priya', first: 'Priya', initials: 'P', photo: 'avatarReviewer1', note: "Elena's 1:31 PM rider, today's review" },
  ines: { id: 'ines', name: 'Ines', first: 'Ines', initials: 'I', photo: 'avatarRider1' },
  marcus: { id: 'marcus', name: 'Marcus', first: 'Marcus', initials: 'M', photo: 'avatarRider2' },
  jess: { id: 'jess', name: 'Jess', first: 'Jess', initials: 'J', photo: 'avatarRider3' },
  walt: { id: 'walt', name: 'Walt', first: 'Walt', initials: 'W', photo: 'avatarReviewer2', note: "Thursday's review" },
};

// ——— Places ——————————————————————————————————————————————————————————————————————————————————————————————————————————————————————

export type Place = { name: string; address?: string; detail?: string; distance?: string };

/**
 * The places of the story (real public places written as plain text; Lakeline Studio is a fictional tenant of the real 400 Westlake Ave
 * N). Distances are from home.
 */
export const places = {
  home: { name: 'Home', address: '1123 E Pine St, Apt 5C', detail: 'Capitol Hill' },
  /** The usual pickup spot. */
  pickup: { name: '11th Ave & E Pine St', address: '11th Ave & E Pine St', detail: 'Capitol Hill · 1 min walk from Home' },
  work: { name: 'Work', address: '400 Westlake Ave N', detail: 'Lakeline Studio · South Lake Union', distance: '1.4 mi' },
  seaDepartures: { name: 'SEA Departures', address: 'Seattle-Tacoma Airport · Departures (Upper Drive)', detail: 'Departures curb', distance: '14.6 mi' },
  seaArrivals: { name: 'SEA Arrivals', address: 'Seattle-Tacoma Airport · Arrivals (Lower Drive)', distance: '14.6 mi' },
  pikePlace: { name: 'Pike Place Market', address: '85 Pike St', distance: '1.1 mi' },
  kingStreet: { name: 'King Street Station', address: '303 S Jackson St', distance: '1.6 mi' },
  volunteerPark: { name: 'Volunteer Park', address: '1247 15th Ave E', distance: '1.2 mi' },
  calAnderson: { name: 'Cal Anderson Park', address: '1635 11th Ave', distance: '0.1 mi' },
} satisfies Record<string, Place>;

/** Saved places, in order (Where to 06, Account 03). */
export const savedPlaces = ['home', 'work', 'seaDepartures', 'calAnderson', 'volunteerPark'] as const;

/** Where to 02–03: "SEA" results, in order. */
export const seaResults: Place[] = [
  { name: 'SEA Departures', address: 'Seattle-Tacoma Airport · Departures, Upper Drive', distance: '14.6 mi' },
  { name: 'SEA Arrivals', address: 'Seattle-Tacoma Airport · Arrivals, Lower Drive', distance: '14.6 mi' },
  { name: 'Seattle Central College', address: '1701 Broadway', distance: '0.4 mi' },
  { name: 'Seattle Art Museum', address: '1300 1st Ave', distance: '1.3 mi' },
  { name: 'Seattle Aquarium', address: '1483 Alaskan Way', distance: '1.4 mi' },
  { name: 'Seattle Center', address: '305 Harrison St', distance: '1.9 mi' },
];

// ——— Rides ———————————————————————————————————————————————————————————————————————————————————————————————————————————————————————

export type RideTypeId = 'standard' | 'comfort' | 'xl';
export type RideOption = { id: RideTypeId; name: string; price: number; seats: number; away: string; arrival: string; nearby: string; note?: string };

/** Ride options at 4:24 for 11th Ave & E Pine St → SEA Departures (14.6 mi, 26 min). Home's "Rides nearby": 4 / 6 / 9 min away. */
export const rideOptions: Record<RideTypeId, RideOption> = {
  standard: { id: 'standard', name: 'Standard', price: 38.2, seats: 4, away: '4 min away', arrival: '4:54 PM', nearby: '4 min away' },
  comfort: {
    id: 'comfort',
    name: 'Comfort',
    price: 46.9,
    seats: 4,
    away: '6 min away',
    arrival: '4:56 PM',
    nearby: '6 min away',
    note: 'Extra legroom, drivers rated 4.9+, quiet ride on request. Beckon One price $42.21; with COMFORT5, $41.90.',
  },
  xl: { id: 'xl', name: 'XL', price: 58.1, seats: 6, away: '9 min away', arrival: '4:59 PM', nearby: '9 min away', note: 'SUVs and minivans. "Just you and 2 bags? Standard fits them for $38.20."' },
};

/** "Rides nearby" on Home 01: three cars within 4 minutes. */
export const ridesNearby = { title: 'Rides nearby', detail: '3 cars within 4 min' } as const;

// ——— The airport trip (the day's main story) ——————————————————————————————————————————————————————————————————————————————————————

/** The fare breakdown (Standard): base + distance + time + airport fee + booking fee = $38.20. */
export const fare = {
  lines: [
    { label: 'Base fare', value: 2.5 },
    { label: 'Distance · 14.6 mi', value: 20.44 },
    { label: 'Time · 26 min', value: 9.1 },
    { label: 'Airport fee', value: 4.16 },
    { label: 'Booking fee', value: 2.0 },
  ],
  total: 38.2,
} as const;

/**
 * Maya's ride to SEA: she opens Beckon at 4:24, confirms Standard on Card •• 4417 at 4:25, Elena accepts (4 min, 0.5 mi away, from First
 * Hill: Madison St → Broadway → E Pine St), is there at 4:28 (PIN 2814; the trip is shared with Jordan), the car is at "13 min · 6.9 mi
 * left" at 4:41 (via I-5 S and SR 518), drops Maya at Departures at 4:54, she rates 5★ and tips $6.00 at 4:55 ($44.20 charged), and the
 * receipt arrives at 4:56. The copy keeps the app's estimate, 14.6 mi / 26 min (the drawn route is 15.1 mi by road).
 */
export const trip = {
  from: places.pickup,
  to: places.seaDepartures,
  distance: '14.6 mi',
  duration: '26 min',
  via: 'via I-5 S and SR 518',
  flight: '6:40 PM',
  bags: 2,
  rideType: 'standard' as RideTypeId,
  payment: 'Card •• 4417 · Personal',
  times: { open: '4:24 PM', confirm: '4:25 PM', accepted: '4:25 PM', here: '4:28 PM', pickedUp: '4:28 PM', progress: '4:41 PM', dropOff: '4:54 PM', rated: '4:55 PM', receipt: '4:56 PM' },
  /** Elena's approach (4:25): "4 min · 0.5 mi away"; 4:26: "2 min · 0.3 mi"; free waiting until 4:30 once she's there. */
  approach: { accepted: '4 min · 0.5 mi away', at426: '2 min · 0.3 mi', freeWaitingEnds: '4:30 PM', route: 'Madison St → Broadway → E Pine St' },
  /** At 4:41: "13 min · 6.9 mi left". */
  onTrip: { remaining: '13 min · 6.9 mi left', arrive: '4:54 PM' },
  pin: '2814',
  share: { with: 'Jordan', link: 'beckon.app/t/7Q2K' },
  fare,
  tip: 6.0,
  charged: 44.2,
  rating: { stars: 5, compliments: ['Smooth driving', 'Helped with bags'] },
  /** How the $44.20 splits: Elena $35.10 (fare $29.10 + tip $6.00), airport fee $4.16, booking fee $2.00, Beckon service fee $2.94. */
  split: { driver: 35.1, airportFee: 4.16, bookingFee: 2.0, serviceFee: 2.94 },
} as const;

/** Home's suggestion and the AI line on Ride options. */
export const suggestion = {
  title: 'Sea-Tac · SEA Departures',
  detail: 'Leave by 4:30 to beat I-5 traffic',
  trailing: '26 min',
  aiLine: 'Traffic on I-5 builds after 4:30. Leave now to save 12 min.',
} as const;

/** The Live Bar's copy (Figma `Live Bar` 18051:1191): Driver on the way (Home 02) and On trip (Home 03). */
export const liveBar = {
  driverOnTheWay: { title: 'Elena arrives in 3 min', subtitle: 'CDR 2471 · Silver hybrid sedan', minutes: 3 },
  onTrip: { title: 'Arriving at SEA 4:54 PM', subtitle: '13 min · 6.9 mi left · via I-5 S', minutes: 13 },
} as const;

/** One conversation in both apps (rider: Your ride 10 at 4:26 shows the first 4; driver: Driving 10 at 4:56 shows all 6, mirrored). */
export const chat = [
  { from: 'elena', at: '4:25', text: "Hi Maya, I'm 3 min away. Are you on the corner of 11th & Pine?" },
  { from: 'maya', at: '4:25', text: 'Yes, on the Pine St side. I have 2 bags.' },
  { from: 'elena', at: '4:26', text: "Got it. I'll stop on E Pine St and open the trunk for your bags." },
  { from: 'maya', at: '4:26', text: 'Perfect, thank you!' },
  { from: 'maya', at: '4:55', text: 'Thanks for the help with the bags, Elena!' },
  { from: 'elena', at: '4:55', text: 'Anytime! Have a great flight.' },
] as const satisfies readonly { from: 'maya' | 'elena'; at: string; text: string }[];

/** iOS notifications and the Watch through the day (iOS extras 2:19). */
export const notifications = {
  timeToLeave: { at: '4:22 PM', title: 'Time to leave for SEA', body: 'Traffic on I-5 builds after 4:30. Leave now to save 12 min.' },
  lockScreen: { at: '4:23', line1: 'Fri 20 · SEA · 26 min', line2: 'Standard · $38.20 · At Departures by 4:54' },
  elenaIsHere: { at: '4:28 PM', title: 'Elena is here', body: 'Silver hybrid sedan · CDR 2471 at 11th Ave & E Pine St. Your PIN is 2814.' },
  arrivingAtSea: { at: '4:51 PM', title: 'Arriving at SEA in 3 min', body: 'Departures, Upper Drive at 4:54 PM. Have your 2 bags ready.' },
  /** Home 05 Notifications (Fri Nov 20). */
  inbox: [
    { at: '4:22 PM', title: 'Time to leave for SEA', body: 'Traffic on I-5 builds after 4:30. Leave now to save 12 min.' },
    { at: '2:05 PM', title: 'Light rain tonight' },
    { at: 'Thu', title: 'Your receipt from Thursday', body: 'Work → Home · Comfort · $21.40, billed to Lakeline Studio' },
    { at: 'Wed', title: 'Try Beckon One' },
  ],
  quickActions: ['Ride to SEA', 'Ride to work', 'Ask Beckon', 'Where to?'],
} as const;

// ——— Maya's trips (Activity, newest first) ——————————————————————————————————————————————————————————————————————————————————————

export type TripRecord = {
  id: string;
  state: 'upcoming' | 'completed' | 'cancelled';
  when: string;
  from: string;
  to: string;
  type: string;
  price: string;
  note?: string;
};

/**
 * Upcoming: her return (Sun Nov 29, booked Fri 12:41 PM, arriving about 3:43 PM) and her usual Monday ride (Mon Nov 30; the Mon Nov 23 one
 * was cancelled because she's away Nov 20–29). Past: today's SEA trip, then Thu–Wed. Thursday's ride was billed to Lakeline Studio
 * (rides home from work after 6 PM, Mon–Fri); Sat Nov 14 at 10:12 PM was split with Jordan ($7.15 each) after a cancelled 9:55 PM ride.
 */
export const trips: TripRecord[] = [
  { id: 'return', state: 'upcoming', when: 'Sun, Nov 29 · 3:15 PM', from: 'SEA Arrivals', to: 'Home', type: 'Comfort', price: 'est. $48.60', note: 'Booked Fri 12:41 PM; arrives about 3:43 PM' },
  { id: 'monday', state: 'upcoming', when: 'Mon, Nov 30 · 8:40 AM', from: 'Home', to: 'Work', type: 'Standard', price: 'est. $16.85', note: 'Her usual Monday ride; pickup window 8:40–8:50 AM' },
  { id: 'today', state: 'completed', when: 'Today · 4:28 PM', from: 'Home', to: 'SEA Departures', type: 'Standard', price: '$44.20' },
  { id: 'thu', state: 'completed', when: 'Thu, Nov 19 · 6:42 PM', from: 'Work', to: 'Home', type: 'Comfort', price: '$21.40', note: 'Business' },
  { id: 'tue', state: 'completed', when: 'Tue, Nov 17 · 8:51 AM', from: 'Home', to: 'Work', type: 'Standard', price: '$16.85' },
  { id: 'satCancelled', state: 'cancelled', when: 'Sat, Nov 14 · 9:55 PM', from: 'Pike Place Market', to: 'Home', type: 'Standard', price: 'No charge' },
  { id: 'sat', state: 'completed', when: 'Sat, Nov 14 · 10:12 PM', from: 'Pike Place Market', to: 'Home', type: 'Standard', price: '$14.30', note: 'Split' },
  { id: 'wed', state: 'completed', when: 'Wed, Nov 11 · 7:05 PM', from: 'King Street Station', to: 'Home', type: 'Standard', price: '$18.90' },
];

/** The cancelled Mon Nov 23 work ride (Schedule & share 02, 10, 11). */
export const cancelledMonday = { when: 'Mon, Nov 23 · 8:40 AM', from: 'Home · 1123 E Pine St', to: 'Work · 400 Westlake Ave N', details: 'Standard · est. $16.85', reason: 'Maya is travelling Nov 20–29' } as const;

/** Thursday's Work → Home (Activity 02–05): Daniel Cho, 6:42 → 6:55 PM, 1.4 mi, 13 min; $21.40 to Lakeline Studio · Business. */
export const thursday = {
  driver: 'daniel' as PersonId,
  times: { start: '6:42 PM', end: '6:55 PM', receipt: '6:56 PM' },
  distance: '1.4 mi',
  duration: '13 min',
  fare: [
    { label: 'Base fare', value: 3.2 },
    { label: 'Distance', value: 4.9 },
    { label: 'Time', value: 6.5 },
    { label: 'Higher demand', value: 4.8 },
    { label: 'Booking fee', value: 2.0 },
  ],
  total: 21.4,
  billedTo: 'Lakeline Studio · Business',
  lostItem: { item: 'A black compact umbrella', where: 'on the back seat', reply: "We'll message Daniel for you" },
  rating: { stars: 5, compliments: ['Smooth driving', 'Clean car'], at: '5:45 PM' },
} as const;

/** The return ride and the family profile (Schedule & share). */
export const scheduleShare = {
  familyProfile: { name: 'Okafor family', limit: '$150/month', member: 'Jordan' },
  safety: { autoShare: 'Automatically after 9 PM', ridePin: 'Asked on every ride', textInsteadOfCalling: true },
  lateNight: { at: '11:30 PM', cars: '2 cars within 6 min', standard: '6 min', comfort: '9 min', xl: '14 min', sharing: 'Shared with Jordan automatically' },
  offline: { at: '4:26 PM', lastUpdated: 'last updated 4:24 PM' },
} as const;

// ——— Payment ——————————————————————————————————————————————————————————————————————————————————————————————————————————————————————

/** Maya's wallet (Payment, Fri Nov 20, 5:12–5:18 PM at SEA). */
export const wallet = {
  cards: [
    { id: 'personal', label: 'Card •• 4417', detail: 'Personal', default: true },
    { id: 'travel', label: 'Travel card •• 6120', detail: 'Exp 08/29 · ZIP 98122', added: '5:13 PM' },
  ],
  applePay: { label: 'Apple Pay', detail: 'Pay with Face ID' },
  business: { label: 'Lakeline Studio', detail: 'Business · monthly statement', expenseNote: 'Required', covers: 'Rides home from work after 6 PM, Mon–Fri', sees: 'Business rides only', november: '1 ride · $21.40' },
  beckonCash: { balance: 25.0, from: 'Gift card redeemed Mon, Nov 2', expires: 'Never expires', useFirst: false, autoReload: false },
  promos: [
    { code: 'COMFORT5', detail: '$5 off one Comfort ride', until: 'Until Dec 31', note: 'Not valid on Standard', added: 'Today' },
    { code: 'RAINYDAY', detail: '$4 off', until: 'Expired Nov 1', expired: true },
  ],
  receipts: { month: 'November', rides: 5, total: 115.65 },
  splitFare: { ride: 'sat', with: 'Jordan', each: 7.15, total: 14.3, at: '5:16 PM' },
  declined: { at: '5:17 PM', what: '$25.00 Beckon Cash top-up on Card •• 4417', why: 'Some banks pause card payments at airports', offer: 'Apple Pay' },
  tips: { default: 6, askAfterEachRide: true, rememberLast: true, last: 'Elena, $6.00, 4:55 PM', changeWindow: '72 hours' },
} as const;

/** Beckon One (Maya isn't a member yet). */
export const beckonOne = { name: 'Beckon One', price: '$9.99', period: 'per month', perks: ['No booking fee', '10% off Comfort', 'Priority airport pickups'], short: 'No booking fee · 10% off Comfort', member: false } as const;

// ——— Ask Beckon ———————————————————————————————————————————————————————————————————————————————————————————————————————————————————

export const askBeckon = {
  sea: {
    ask: 'Get me to SEA by 5:30 with 2 bags',
    answer: 'Leave by 4:30 to beat I-5 traffic. Standard fits 2 bags: $38.20, at Departures by 4:54.',
    plan: 'At Departures by 4:54 PM; your 6:40 PM flight is 1 h 46 min after drop-off.',
  },
  pikePlace: { ask: 'How much to Pike Place right now?', answer: 'Standard about $14, 9 min.', quote: 'Standard $14.20, 3 min away, arrives 1:00 PM; Pike Place Market is 1.1 mi away.' },
  monday: {
    ask: 'Book my usual Monday ride',
    answer: "You're back Sun, Nov 29. Book Mon, Nov 30 at 8:40 AM? Standard, about $16.85.",
    done: "Done… I'll remind you the night before.",
    toast: 'Ride scheduled for Mon, Nov 30',
  },
} as const;

// ——— The driver (Elena, Beckon Driver) ——————————————————————————————————————————————————————————————————————————————————————————

export type DriverTrip = { at: string; from: string; to: string; pay: number; tip?: number; rider?: PersonId };

/**
 * Elena's Friday: online since 10:18 AM in the "Seattle & SEA airport" zone, a break 3:30–4:18 (online time frozen at 5 h 12 m), offline
 * at 4:18 with $184.00 · 9 trips, online again at 4:19 ("Busy on Capitol Hill: pickups about 3 min away"), Maya's request at 4:25, the
 * SEA trip pays $29.10 + $6.00 tip = $35.10, then $219.10 · 10 trips and the SEA queue at 4:57 (#14, about 22 min).
 */
export const driverDay = {
  zone: 'Seattle & SEA airport',
  onlineSince: '10:18 AM',
  break: { from: '3:30 PM', until: '4:18 PM', at: '3:54 PM', left: '24 min left · back online at 4:18 PM' },
  before: { total: 184.0, trips: 9, online: '5 h 12 m', tips: 28.0 },
  after: { total: 219.1, trips: 10, online: '5 h 51 m', at: '4:58 PM' },
  goOnline: { at: '4:19 PM', line: 'Busy on Capitol Hill: pickups about 3 min away.' },
  waiting: { at: '4:21 PM', online: '5 h 14 m' },
  /** The 4:25 request (Driving 01): 15 seconds to accept. */
  request: {
    kicker: 'Standard · New request',
    fare: 29.1,
    details: '4 min · 0.5 mi away',
    pickup: { title: 'Capitol Hill · 11th Ave & E Pine St', detail: 'Pickup · 4 min away' },
    dropoff: { title: 'SEA · Departures', detail: 'Drop-off · 26 min · 14.6 mi' },
    rider: { name: 'Maya', detail: '4.9 · 2 bags' },
    seconds: 15,
  },
  tripPay: { fare: 29.1, tip: 6.0, total: 35.1 },
  queue: { at: '4:57 PM', title: 'SEA queue', place: '#14', wait: 'About 22 min to your next ride', rule: 'Stay in the SEA driver lot; come back within 45 min after a short SEA trip to keep your spot.' },
  /** Navigation copy (Driving 02–06). */
  navigation: {
    '4:26': { turn: '0.2 mi · Turn right onto E Pine St', eta: '2 min · 0.3 mi' },
    '4:41': { turn: '3.8 mi · Take the exit for SR 518 W' },
    '4:52': { turn: '200 ft · Keep left for Departures, Upper Drive', eta: '2 min · 0.3 mi' },
  },
  ratesMaya: { stars: 5, compliments: ['On time', 'Easy pickup'] },
  /** The Watch at 4:57: 5 h 50 m online; last trip "+$35.10 · Maya to SEA · $6.00 tip". */
  watch: { online: '5 h 50 m', last: '+$35.10 · Maya to SEA · $6.00 tip' },
} as const;

/** Elena's nine trips before the SEA trip ($184.00, tips $28.00). Best hour: 12 PM, $51.50. */
export const driverTrips: DriverTrip[] = [
  { at: '10:46 AM', from: 'First Hill', to: 'South Lake Union', pay: 11.6 },
  { at: '11:09 AM', from: 'South Lake Union', to: 'Ballard', pay: 20.4, tip: 5 },
  { at: '11:41 AM', from: 'Ballard', to: 'Fremont', pay: 9.7 },
  { at: '12:04 PM', from: 'Fremont', to: 'Pike Place Market', pay: 17.8, tip: 3 },
  { at: '12:38 PM', from: 'Pike Place Market', to: 'SEA Departures', pay: 33.7, tip: 5 },
  { at: '1:31 PM', from: 'SEA Arrivals', to: 'Bellevue', pay: 36.5, tip: 5, rider: 'priya' },
  { at: '2:18 PM', from: 'Bellevue', to: 'Capitol Hill', pay: 27.9, tip: 5, rider: 'ines' },
  { at: '2:52 PM', from: 'Capitol Hill', to: 'Pioneer Square', pay: 14.2, tip: 2, rider: 'marcus' },
  { at: '3:11 PM', from: 'Pioneer Square', to: 'First Hill', pay: 12.2, tip: 3, rider: 'jess' },
];

/** Today by hour (from the trips; the SEA trip lands at 4 PM). */
export const driverByHour = [
  { hour: '10 AM', total: 11.6 },
  { hour: '11 AM', total: 30.1 },
  { hour: '12 PM', total: 51.5, best: true },
  { hour: '1 PM', total: 36.5 },
  { hour: '2 PM', total: 42.1 },
  { hour: '3 PM', total: 12.2 },
  { hour: '4 PM', total: 35.1 },
] as const;

/** This week (Mon–Fri): fares $734.90 + tips $131.15 = $866.05 · 43 trips. Payout Mon, Nov 23. */
export const driverWeek = {
  days: [
    { day: 'Mon', total: 211.3, trips: 11, tips: 31.5 },
    { day: 'Tue', total: 198.75, trips: 10, tips: 27.25 },
    { day: 'Wed', total: 0, trips: 0, off: true },
    { day: 'Thu', total: 236.9, trips: 12, tips: 38.4 },
    { day: 'Fri', total: 219.1, trips: 10, tips: 34.0 },
  ],
  total: 866.05,
  trips: 43,
  fares: 734.9,
  tips: 131.15,
} as const;

/** Payouts: every Monday to Checking •• 3308; instant cash out costs $0.85 ($866.05 → $865.20). */
export const payouts = { account: 'Checking •• 3308', schedule: 'Every Monday', next: 'Mon, Nov 23', instantFee: 0.85, instantOf: 866.05, instantGets: 865.2 } as const;

/** Elena's ratings (Earnings & account 05). */
export const driverRatings = {
  rating: '4.97',
  from: 'Your rating from the last 500 rated trips',
  acceptance: '94%',
  cancellation: '1%',
  lifetimeTrips: { before: 2140, after: 2141 },
  compliments: [
    { label: 'Smooth driving', count: 412 },
    { label: 'Clean car', count: 351 },
    { label: 'Helped with bags', count: 268 },
    { label: 'Great conversation', count: 187 },
  ],
  reviewers: [
    { person: 'priya' as PersonId, when: 'Today' },
    { person: 'walt' as PersonId, when: 'Thu' },
  ],
} as const;

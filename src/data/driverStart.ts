import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import type { RideType } from '@/components/Request';
import { elena } from './profile';
import { driverDay, payouts, usd } from './story';

/**
 * Driver · Getting started (Figma page 18054:24): Elena signs in on a new phone (Fri Nov 20, 10:31–10:35 AM; 01 Welcome → 02 Sign in →
 * 03 Vehicle → 04 Documents → 05 Payouts), then the Drive tab's three states: 06 Go online (offline at 4:18 PM, $184.00 · 9 trips),
 * 07 Online, waiting (4:21, the demand map) and 08 Break (3:54, 24 min left). The Figma screens are the source for the copy below; the
 * facts come from `story.ts` and `profile.ts`.
 */

/**
 * Where Getting started goes. The setup steps carry `?setup=1` so their Continue moves on to the next step; opened without it (Account's
 * Vehicle, Documents and Payouts rows), Continue goes back where you came from.
 */
export const startHref = {
  welcome: '/driver/start' as Href,
  signIn: '/driver/start/sign-in' as Href,
  vehicle: '/driver/start/vehicle?setup=1' as Href,
  documents: '/driver/start/documents?setup=1' as Href,
  payouts: '/driver/start/payouts?setup=1' as Href,
  /** Finish setup and Sign in's destination: the Drive tab (06 Go online). */
  drive: '/driver/drive' as Href,
  /** The 4:25 request (Driving 01), pushed over Drive once Elena is online. */
  request: '/driver/trip' as Href,
} as const;

/** The status bar times Figma shows on each screen (the app shows the device's own clock). */
export const startTimes = {
  welcome: '10:31 AM',
  signIn: '10:32 AM',
  vehicle: '10:33 AM',
  documents: '10:34 AM',
  payouts: '10:35 AM',
  goOnline: '4:18 PM',
  waiting: '4:21 PM',
  break: '3:54 PM',
} as const;

/** 01 Welcome (18088:6470). */
export const welcome = {
  app: 'Driver',
  title: 'Drive Seattle,\non your own time',
  body: 'Pick up riders nearby, keep 100% of your tips and get paid every Monday.',
  signIn: 'Sign in',
  become: 'Become a driver',
} as const;

/** 02 Sign in (18088:8122): the code went out at 10:32 AM and Elena has typed its first four digits, 3906. */
export const signIn = {
  nav: 'Sign in',
  title: 'What’s your number?',
  body: 'Use the phone number on your Beckon Driver account. We’ll text you a code.',
  phoneLabel: 'Phone number',
  phone: elena.signIn.phone,
  helper: `Code sent at ${elena.signIn.codeSentAt}`,
  codeLabel: 'Enter the 6-digit code',
  typed: elena.signIn.typed,
  /** "Resend code in 0:24", counting down; then "Resend code". */
  resendAfter: 24,
  resendIn: (seconds: number) => `Resend code in 0:${String(seconds).padStart(2, '0')}`,
  resend: 'Resend code',
  trouble: 'Trouble signing in?',
  next: 'Continue',
} as const;

/** The Onboarding Header's progress: 14 steps, Vehicle is 5, Documents 9 and Payouts the last. */
export const setupSteps = { total: 14, vehicle: 5, documents: 9, payouts: 14 } as const;

export type RideTypeRow = { type: RideType; name: string; detail: string; eligible: boolean };

/** 03 Vehicle (18091:6913): Silver hybrid sedan · CDR 2471, Standard and Comfort, not XL (it needs 6 seats). */
export const vehicle = {
  title: 'Your vehicle',
  body: 'Riders see these details when you accept a request. Keep them up to date.',
  car: { name: elena.vehicle, detail: `${elena.plate} · ${elena.vehicleDetail.plate} · ${elena.vehicleDetail.seats} seats`, edit: 'Edit' },
  typesTitle: 'Ride types you can drive',
  types: [
    { type: 'standard', name: 'Standard', detail: 'Up to 4 riders · most requests', eligible: true },
    { type: 'comfort', name: 'Comfort', detail: 'Newer cars with extra legroom', eligible: true },
    { type: 'xl', name: 'XL', detail: 'Needs 6 seats', eligible: false },
  ] as readonly RideTypeRow[],
  notEligible: 'Not eligible',
  note: 'Keep the trunk clear on airport runs: riders often bring 2 bags.',
  next: 'Continue',
} as const;

export type DocumentRow = { icon?: IconName; photo?: boolean; title: string; detail: string };

/** 04 Documents (18091:6988): all six approved, and the trip insurance note. */
export const documents = {
  title: 'Your documents',
  body: 'All approved. We’ll remind you a month before anything expires.',
  rows: [
    { icon: 'identification-card', title: 'Driver’s license', detail: 'Washington · expires Jun 2029' },
    { icon: 'file-text', title: 'Vehicle registration', detail: `${elena.plate} · renews Mar 2027` },
    { icon: 'shield-check', title: 'Insurance', detail: 'Policy •• 7720 · renews Jan 2027' },
    { icon: 'seal-check', title: 'Background check', detail: 'Cleared Mar 3, 2026' },
    { photo: true, title: 'Profile photo', detail: 'Riders see it at pickup' },
    { icon: 'car', title: 'Vehicle inspection', detail: 'Passed Oct 12, 2026' },
  ] as readonly DocumentRow[],
  status: 'Approved',
  covered: { title: 'Covered on every trip', body: elena.insuranceNote },
  next: 'Continue',
} as const;

export type PayoutRow = { icon: IconName; title: string; detail: string; value?: string };

/** 05 Payouts (18091:7089): every Monday to Checking •• 3308 (next Mon, Nov 23); instant cash out $0.85; tips are hers. */
export const payoutSetup = {
  title: 'How you get paid',
  body: 'Earnings land every Monday. Need them sooner? Cash out any time.',
  account: { title: payouts.account, detail: 'Your payout account', action: 'Change' },
  rows: [
    { icon: 'calendar-check', title: 'Weekly payout', detail: 'Free · every Monday', value: payouts.next },
    { icon: 'lightning', title: 'Instant cash out', detail: `${usd(payouts.instantFee)} each · arrives in minutes` },
    { icon: 'hand-coins', title: 'Tips', detail: 'You keep 100% of every tip' },
  ] as readonly PayoutRow[],
  finish: 'Finish setup',
} as const;

/**
 * The Drive tab (06–08, and after the SEA trip). The status pill reads Offline, Online or On a break; tapping it while online takes a
 * break, and tapping "On a break" goes back online. `requestAfter`: how long after going online Maya's request comes in.
 */
export const drive = {
  status: { offline: 'Offline', online: 'Online', break: 'On a break' },
  breakHint: 'Takes a break: requests pause',
  resumeHint: 'Ends the break: requests come in again',
  today: 'today',
  /** 06 Go online (4:18 PM). */
  offline: {
    title: 'You’re offline',
    detail: (trips: number, online: string) => `${trips} trips · ${online} online today`,
    line: driverDay.goOnline.line,
    filters: 'Ride preferences',
  },
  /** 07 Online, waiting (4:21 PM). */
  online: {
    kicker: 'Busy near you',
    title: 'Finding your next ride',
    body: 'Requests on Capitol Hill are coming in every few minutes.',
  },
  /** After the SEA trip (an app addition: no Figma frame): Elena waits in the SEA queue (#14, about 22 min). */
  queue: {
    kicker: `SEA queue · ${driverDay.queue.place}`,
    title: 'Finding your next ride',
    body: `${driverDay.queue.wait}. Stay in the SEA driver lot to keep your spot.`,
  },
  /** 08 Break (3:54 PM): 24 of 48 minutes left. */
  break: {
    kicker: `Requests paused · Break since ${driverDay.break.from}`,
    minutes: '24',
    unit: 'min left',
    body: `Back online at ${driverDay.break.until}. We’ll ask before sending requests.`,
    progress: 0.5,
    button: 'Go online now',
  },
  stats: { today: 'Today', trips: 'Trips', online: 'Online' },
  /** Maya's request comes in this long after Elena goes online (Figma: online 4:19, request 4:25). */
  requestAfter: 6000,
} as const;

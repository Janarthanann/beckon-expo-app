import type { ImageKey } from './images';

/**
 * The two people whose phones the apps are: Maya Okafor (the rider app, Beckon) and Elena Ruiz (the driver app, Beckon Driver). Their
 * account details, from the story canon and the flows' canon additions.
 */
export const maya = {
  name: 'Maya Okafor',
  first: 'Maya',
  initials: 'MO',
  age: 29,
  role: 'UX researcher',
  company: 'Lakeline Studio',
  email: 'maya@beckon.app',
  phone: '(206) 555-0147',
  photo: 'avatarMaya' as ImageKey,
  rating: '4.9',
  home: '1123 E Pine St, Apt 5C',
  work: '400 Westlake Ave N',
  pickup: '11th Ave & E Pine St',
  card: 'Card •• 4417',
  /** Ride preferences (Onboarding 05, Account 06). */
  preferences: { quietRide: true, helpWithBags: true, temperature: 'Warmer', defaultRide: 'Standard', pickup: '11th Ave & E Pine St', pets: false, wheelchair: false },
  /** Safety (Onboarding 06, Account 07): Jordan is the trusted contact. */
  safety: { trustedContact: 'Jordan Okafor', relation: 'Brother', ridePin: true, shareTrip: 'Automatically after 9 PM', textInsteadOfCalling: true },
  /** The Business profile (Lakeline Studio): monthly statement, receipts to maya@beckon.app. */
  business: { company: 'Lakeline Studio', title: 'Maya Okafor · UX researcher', address: '400 Westlake Ave N', billing: 'Monthly statement', expenseNote: 'Required', receipts: 'maya@beckon.app' },
  /** Beckon One: not a member yet. */
  beckonOne: false,
  /** Account › Appearance: theme Automatic, app icon Blue. */
  appearance: { theme: 'Automatic', icon: 'Blue' },
  version: 'Beckon 1.0.0',
} as const;

export const elena = {
  name: 'Elena Ruiz',
  first: 'Elena',
  initials: 'ER',
  phone: '(206) 555-0168',
  photo: 'avatarElena' as ImageKey,
  rating: '4.97',
  rides: '2,140 rides',
  vehicle: 'Silver hybrid sedan',
  plate: 'CDR 2471',
  /** Driver · Getting started 03 Vehicle: eligible for Standard and Comfort, not XL (6 seats). */
  vehicleDetail: { plate: 'Washington plate', seats: 4, eligible: ['Standard', 'Comfort'], notEligible: 'XL (needs 6 seats)' },
  zone: 'Seattle & SEA airport',
  payoutAccount: 'Checking •• 3308',
  /** Driver · Getting started 02 Sign in (a new phone, 10:31–10:35 AM): code sent at 10:32, first four digits 3906. */
  signIn: { phone: '(206) 555-0168', codeSentAt: '10:32 AM', typed: '3906' },
  /** Driver · Getting started 04 Documents: all approved. */
  documents: [
    { label: 'WA driver’s license', detail: 'Expires Jun 2029' },
    { label: 'Vehicle registration', detail: 'Renews Mar 2027' },
    { label: 'Insurance', detail: 'Policy •• 7720 · renews Jan 2027' },
    { label: 'Background check', detail: 'Cleared Mar 3, 2026' },
    { label: 'Profile photo', detail: 'Approved' },
    { label: 'Vehicle inspection', detail: 'Passed Oct 12, 2026' },
  ],
  insuranceNote: 'Beckon’s trip insurance applies from accept to drop-off.',
} as const;

import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { elena, maya } from './profile';
import { people, places, storyTimes, today, trip } from './story';

/**
 * Onboarding (Figma page 2:9): Maya's first setup, Sun Nov 8, 8:12–8:21 PM, at home. 01 Location · 02 Notifications · 03 Home & Work ·
 * 04 Payment · 05 Ride preferences · 06 Safety · 07 Business profile · 08 Accessibility · 09 Live Activities · 10 All set. Each screen's
 * main button (and its "Not now" or "Skip") goes on to the next; All set goes to Home.
 */
export const onboardingDay = storyTimes.onboarding.day;

/** Figma's Onboarding Header runs 1–14: these screens sit at steps 1, 3, 4, 6, 7, 8, 10, 11 and 13. */
export const ONBOARDING_STEPS = 14;

export const onboardingHref = {
  location: '/onboarding' as Href,
  notifications: '/onboarding/notifications' as Href,
  places: '/onboarding/places' as Href,
  payment: '/onboarding/payment' as Href,
  preferences: '/onboarding/preferences' as Href,
  safety: '/onboarding/safety' as Href,
  business: '/onboarding/business' as Href,
  accessibility: '/onboarding/accessibility' as Href,
  live: '/onboarding/live' as Href,
  done: '/onboarding/done' as Href,
  /** "Book your first ride": Home. */
  home: '/home' as Href,
} as const;

const notNow = 'Not now';

/** 01 Location (8:12): Maya's blue dot at her door on Capitol Hill, with her address over it. */
export const locationStep = {
  time: '8:12 PM',
  step: 1,
  title: 'Turn on location',
  body: 'Beckon uses it to set your pickup and show cars nearby, only while you use the app.',
  address: '1123 E Pine St',
  allow: 'Allow location',
  notNow,
} as const;

/** 02 Notifications (8:13): two previews of the ride's alerts, then the three kinds. */
export const notificationsStep = {
  time: '8:13 PM',
  step: 3,
  title: 'Turn on notifications',
  body: 'Know when your driver is close, and get a reminder before rides you schedule.',
  previews: [
    { title: `${elena.first} is here`, body: `${elena.vehicle} · ${elena.plate}.\nYour PIN is ${trip.pin}.`, time: 'now', timeSensitive: true },
    { title: `${elena.first} is on the way`, body: `Arriving in 4 min.\nPickup at ${places.pickup.name}.`, time: '3m ago', timeSensitive: false },
  ],
  rows: [
    { key: 'trips', icon: 'car' as IconName, label: 'Trip updates' },
    { key: 'reminders', icon: 'calendar-check' as IconName, label: 'Scheduled ride reminders' },
    { key: 'offers', icon: 'tag' as IconName, label: 'Offers and Beckon One' },
  ],
  cta: 'Turn on notifications',
  notNow,
} as const;

/**
 * 03 Home & Work (8:14): Map · Home → Work · 520 at y −15 with its route, the "Home" and "Work" labels 25pt over the route's ends, and
 * the sheet from y 330.
 */
export const placesStep = {
  time: '8:14 PM',
  step: 4,
  title: 'Add Home and Work',
  body: 'Save the places you go most. They’re one tap away on Home.',
  home: { title: places.home.name, subtitle: places.home.address },
  work: { title: places.work.name, subtitle: places.work.address },
  add: 'Add a place',
  /** The map labels, in Map · Home → Work points. */
  pins: { home: [353.5, 292] as [number, number], work: [49, 140] as [number, number] },
  cta: 'Save places',
} as const;

/** 04 Payment (8:15): Card •• 4417 chosen over Apple Pay. */
export const paymentStep = {
  time: '8:15 PM',
  step: 6,
  title: 'How will you pay?',
  body: 'Add a card or Apple Pay to start. You can switch to another one before any ride.',
  addCard: 'Add another card',
  cta: 'Continue',
} as const;

/** 05 Ride preferences (8:16): Quiet ride and Help with bags on, temperature Warmer. */
export const preferencesStep = {
  time: '8:16 PM',
  step: 7,
  title: 'How do you like to ride?',
  body: 'Drivers see these before pickup. You can change them for any ride.',
  options: [
    { key: 'quietRide', icon: 'speaker-simple-x' as IconName, title: 'Quiet ride', subtitle: 'Your driver keeps the chat to a minimum' },
    { key: 'helpWithBags', icon: 'suitcase' as IconName, title: 'Help with bags', subtitle: 'Your driver helps load your bags' },
  ],
  temperatureLabel: 'Temperature',
  temperatures: ['Cooler', 'No preference', maya.preferences.temperature],
  caption: 'Your driver sets the heat before you get in.',
  cta: 'Continue',
} as const;

/** 06 Safety (8:17): Jordan is the trusted contact; the ride PIN is on. */
export const safetyStep = {
  time: '8:17 PM',
  step: 8,
  title: 'Set up safety',
  body: 'Pick someone who can follow your rides, and use a PIN so you always get in the right car.',
  contactLabel: 'Trusted contact',
  contact: { name: people.jordan.name, detail: `${maya.safety.relation} · Can follow rides you share` },
  pinLabel: 'Ride PIN',
  pinRow: 'Ask for a ride PIN',
  pinCaption: 'Read your PIN to the driver before you get in. The trip can’t start without it.',
  emergency: 'In an emergency, call 911 from the shield on any ride.',
  cta: 'Continue',
} as const;

/** 07 Business profile (8:18): Lakeline Studio, monthly statement, receipts to maya@beckon.app. */
export const businessStep = {
  time: '8:18 PM',
  step: 10,
  title: 'Riding for work?',
  body: 'Add your Lakeline Studio profile. Work rides go on the company’s monthly statement.',
  name: maya.business.company,
  detail: 'Business profile',
  rows: [
    { icon: 'buildings' as IconName, label: 'Office', value: maya.business.address },
    { icon: 'receipt' as IconName, label: 'Billing', value: maya.business.billing },
    { icon: 'envelope' as IconName, label: 'Receipts', value: maya.business.receipts },
  ],
  cta: 'Add Business profile',
  notNow,
} as const;

/** 08 Accessibility (8:19): only "Text instead of calling" is on. */
export const accessibilityStep = {
  time: '8:19 PM',
  step: 11,
  title: 'Accessibility',
  body: 'Tell drivers what helps, so every pickup goes smoothly. Only you and your driver see this.',
  rows: [
    { key: 'wheelchair', icon: 'wheelchair' as IconName, label: 'Wheelchair-accessible rides' },
    { key: 'serviceAnimal', icon: 'paw-print' as IconName, label: 'Service animal' },
    { key: 'textInstead', icon: 'chat-circle-text' as IconName, label: 'Text instead of calling' },
    { key: 'extraTime', icon: 'clock' as IconName, label: 'Extra time to get in' },
  ],
  note: 'Beckon follows your iPhone’s text size and VoiceOver.',
  cta: 'Continue',
} as const;

/**
 * 09 Live Activities (8:20): a Lock Screen preview of the main story at 4:26 (Fri Nov 20), Elena 2 min away, as the iOS Extras' Live
 * Activity (State Driver arriving, `data/extras.ts`) shows it, scaled to 91%.
 */
export const liveStep = {
  time: '8:20 PM',
  step: 13,
  title: 'On your Lock Screen',
  body: 'See your driver’s arrival and your trip’s progress without opening Beckon.',
  lockScreen: { date: today.date, clock: '4:26' },
  cta: 'Allow Live Activities',
  notNow,
} as const;

/** 10 All set (8:21): what Beckon remembers. */
export const doneStep = {
  time: '8:21 PM',
  title: `You’re all set, ${maya.first}`,
  body: 'Here’s what Beckon will remember.\nChange it any time in Account.',
  rows: [
    { key: 'home', icon: 'house' as IconName, label: 'Home', value: '1123 E Pine St' },
    { key: 'work', icon: 'briefcase' as IconName, label: 'Work', value: maya.work },
    { key: 'payment', icon: 'credit-card' as IconName, label: 'Payment', value: maya.card },
    { key: 'business', icon: 'buildings' as IconName, label: 'Business', value: maya.company },
    { key: 'contact', icon: 'users' as IconName, label: 'Trusted contact', value: maya.safety.trustedContact },
  ],
  cta: 'Book your first ride',
} as const;

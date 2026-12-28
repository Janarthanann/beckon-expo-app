import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { askBeckon, rideOptions, storyTimes, type RideTypeId } from './story';

/**
 * Launch (Figma page 2:7, Fri Nov 20 at 4:19 PM: Maya opens Beckon on a new phone): 01 Splash, then the Welcome pager, 02 Welcome ·
 * 03 Rides in minutes · 04 Ask Beckon. "Get started" sets up a new rider (Onboarding); "I have an account" signs in (Auth).
 */
export const launchTime = storyTimes.launch;

/** How long the splash stays before it hands over to the Welcome pager. */
export const SPLASH_MS = 1200;

export const launchHref = {
  welcome: '/launch/welcome' as Href,
  /** "I have an account": Auth · 01 Sign in. */
  signIn: '/auth' as Href,
  /** "Get started": Onboarding · 01 Location. */
  getStarted: '/onboarding' as Href,
} as const;

/** The pager's three pages, in Figma order (`/launch/welcome?page=1|2|3`). */
export const welcomePages = [
  { key: 'welcome', name: '02 Welcome', title: 'Your ride,\na wave away', body: 'Book in a few taps or just ask Beckon. Drivers are out all over Seattle.' },
  { key: 'rides', name: '03 Rides in minutes', title: 'Rides in minutes', body: 'See cars near you, pick Standard, Comfort or XL, and know the price before you book.' },
  { key: 'ask', name: '04 Ask Beckon', title: 'Ask Beckon', body: 'Say where you need to be and when. Beckon finds the time, the ride and the price.' },
] as const;

export type WelcomePageKey = (typeof welcomePages)[number]['key'];

/** The two actions under every page. */
export const welcomeActions = { start: 'Get started', account: 'I have an account' } as const;

/**
 * 03 Rides in minutes: the map card is a window on Home's map (Map · Capitol Hill · 520 at the same screen place, y −40), so map points
 * are Figma's: the pickup pin at the corner, Maya's blue dot at her door (250, 292: Home 01's spot), a car on Broadway heading north
 * and one on E Pike St heading east (the map's E Pike St car spot). Below it the three Ride Type Tiles (on `bg/surface` here).
 */
export const ridesPage = {
  cars: [
    { street: 'Broadway', at: [102, 339] as [number, number], heading: 0 },
    { street: 'E Pike St', at: [262, 365] as [number, number], heading: 90 },
  ],
  tiles: (['standard', 'comfort', 'xl'] as RideTypeId[]).map((id) => ({ id, detail: rideOptions[id].nearby })),
} as const;

/** 04 Ask Beckon: the SEA question and answer, then two prompts to try. */
export const askPage = {
  ask: askBeckon.sea.ask,
  answer: askBeckon.sea.answer,
  kicker: 'Try asking',
  prompts: [
    { icon: 'map-pin' as IconName, prompt: askBeckon.pikePlace.ask },
    { icon: 'calendar-check' as IconName, prompt: askBeckon.monday.ask },
  ],
} as const;

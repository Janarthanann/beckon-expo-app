import type { Href } from 'expo-router';
import type { IconName } from '@/components/Icon';
import { maya } from './profile';
import { places, today, trips } from './story';

/**
 * Auth (Figma page 2:8, Fri Nov 20, 4:20–4:24 PM): Maya signs in on a new phone. 01 Sign in · 02 Phone · 03 Code · 04 Apple sign-in ·
 * 05 Help · 06 Account found · 07 Welcome back · 08 Face ID lock. Her places, cards and ride settings come with her; signing in leads
 * straight into Home, and the Face ID lock (4:24) is Account › Privacy's setting: it asks as the app launches or comes back.
 */
export const authTimes = { signIn: '4:20', phone: '4:20', code: '4:21', apple: '4:21', help: '4:21', found: '4:21', welcomeBack: '4:22', lock: '4:24' } as const;

/** Where Auth goes. */
export const authHref = {
  signIn: '/auth' as Href,
  phone: '/auth/phone' as Href,
  code: '/auth/code' as Href,
  apple: '/auth/apple' as Href,
  help: '/auth/help' as Href,
  found: '/auth/found' as Href,
  welcomeBack: '/auth/welcome-back' as Href,
  lock: '/auth/lock' as Href,
  /** Home, once you're in (a cold lock with nothing underneath unlocks to Home). */
  home: '/home' as Href,
} as const;

/** 01 Sign in. */
export const signIn = {
  title: 'Sign in to Beckon',
  body: 'Your saved places, cards and ride settings come with you.',
  apple: 'Continue with Apple',
  phone: 'Continue with phone',
  terms: 'By continuing, you agree to the Beckon Terms of Service and Privacy Policy.',
} as const;

/** 02 Phone (the field is filled with Maya's number, the phone pad up). */
export const phoneStep = {
  title: 'What’s your number?',
  body: 'We’ll text you a 6-digit code to sign in.',
  label: 'Phone number',
  value: maya.phone,
  send: 'Send code',
  trouble: 'Trouble signing in?',
} as const;

/** 03 Code: five digits typed, the sixth cell waiting; the resend timer at 0:42. Typing the last digit verifies too. */
export const codeStep = {
  title: 'Enter the code',
  body: (phone: string) => `We texted a 6-digit code to ${phone}.`,
  typed: '39165',
  resendIn: 42,
  resendLabel: (seconds: number) => `Resend code in 0:${String(seconds).padStart(2, '0')}`,
  resend: 'Resend code',
  verify: 'Verify',
  help: 'Didn’t get it? Get help',
} as const;

/** 04 Apple sign-in: the system sheet over Sign in (Share My Email is chosen). */
export const appleSheet = {
  title: 'Sign in with Apple',
  body: 'Use your Apple Account to sign in\nto Beckon.',
  name: maya.name,
  share: { label: 'Share My Email', detail: maya.email },
  hide: { label: 'Hide My Email', detail: 'Forward to your inbox' },
  continue: 'Continue',
} as const;

/** 05 Help. The topics have no screens of their own: they answer the tap. */
export const helpStep = {
  title: 'Trouble signing in?',
  body: 'Pick what’s going on and we’ll get you back in.',
  topics: [
    { icon: 'chat-circle-text' as IconName, label: 'I didn’t get the code' },
    { icon: 'device-mobile' as IconName, label: 'I have a new phone number' },
    { icon: 'apple-logo' as IconName, label: 'Apple sign-in isn’t working' },
    { icon: 'info' as IconName, label: 'Something else' },
  ],
  note: 'Beckon will never call or text to ask for your code.',
  newCode: 'Text me a new code',
  support: 'Contact support',
} as const;

/** 06 Account found. */
export const foundStep = {
  title: 'We found your account',
  body: (phone: string) => `${phone} is linked to your account.\nYour places and cards come with you.`,
  rows: [
    { label: 'Name', value: maya.name },
    { label: 'Email', value: maya.email },
    { label: 'Home', value: maya.home },
    { label: 'Work', value: maya.work },
    { label: 'Payment', value: maya.card },
  ],
  continue: `Continue as ${maya.first}`,
  other: 'Not you? Use another account',
} as const;

const thursday = trips.find((t) => t.id === 'thu')!;

/** 07 Welcome back (4:22): her last ride (Thursday's, billed to Lakeline Studio), saved places and payment. */
export const welcomeBack = {
  kicker: today.date,
  title: `Welcome back, ${maya.first}`,
  body: 'Your places, cards and ride settings are all here.',
  lastRide: {
    label: 'Last ride',
    when: thursday.when,
    route: `${thursday.from} → ${thursday.to} · ${thursday.type} · ${thursday.note}`,
    price: thursday.price,
  },
  places: { label: 'Saved places', home: { title: places.home.name, subtitle: places.home.address }, work: { title: places.work.name, subtitle: places.work.address } },
  payment: { label: 'Payment' },
  cta: 'Go to Home',
} as const;

/** Auth · 08 Face ID lock (Figma Light 14142:3825, Dark 14142:3855, 4:24 PM): the lock's copy. */
export const lockScreen = {
  title: 'Unlock Beckon',
  body: 'Your cards and saved places stay hidden\nuntil it’s you.',
  faceId: 'Face ID',
  scanning: 'Scanning…',
  unlocked: 'Unlocked',
  passcode: 'Use passcode',
} as const;

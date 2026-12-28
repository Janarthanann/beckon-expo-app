import type { Href } from 'expo-router';
import type { AppIconLook } from '@/components/AppIcon';
import type { IconName } from '@/components/Icon';
import type { PlaceType } from '@/components/Request';
import type { Appearance } from '@/store/useAppearance';
import type { ImageKey } from './images';
import { maya } from './profile';
import { beckonOne, places, trips, wallet } from './story';

/**
 * Account (Figma page 2:18: Account · 01–12, Light 12018:13549…19609, Dark 12018:21323…21976). Maya at home, Fri Nov 20, 2:06–2:20
 * PM. Copy verbatim from Figma; the kickers are written in sentence case (the Kicker style sets them in capitals).
 */

/** Where Account's rows go (other flows' routes are typed loosely, so they can land after this file). */
const r = (path: string) => path as Href;
export const to = {
  account: r('/account'),
  personal: r('/account/personal'),
  places: r('/account/places'),
  business: r('/account/business'),
  one: r('/account/one'),
  preferences: r('/account/preferences'),
  safety: r('/account/safety'),
  notifications: r('/account/notifications'),
  appearance: r('/account/appearance'),
  privacy: r('/account/privacy'),
  help: r('/account/help'),
  about: r('/account/about'),
  /** Widgets & Watch (an app addition): the iOS Extras previews. */
  extras: r('/extras'),
  /** Schedule & share 06 Trusted contacts (Jordan; "Share automatically · Rides after 9 PM") and 08 Ride PIN. */
  trustedContacts: r('/schedule/contacts'),
  ridePin: r('/schedule/pin'),
  /** Ask Beckon 08 What Beckon knows. */
  whatBeckonKnows: r('/ask/knows'),
  /** Activity 02 Trip detail and 04 Lost item: Thursday's Work → Home with Daniel (the umbrella left on the back seat). */
  tripDetail: r('/activity/trip'),
  lostItem: r('/activity/lost'),
  /** Auth · 08 Face ID lock: Privacy's Face ID lock switch shows it when turned on. */
  lock: r('/auth/lock'),
};

type Row = { key: string; icon: IconName; label: string; to?: Href };

/** 01 Account (the tab root, 2:06 PM). */
export const account = {
  title: 'Account',
  profile: { name: maya.name, detail: `${maya.email} · Personal info` },
  perks: [
    { key: 'business', icon: 'briefcase', label: 'Business profile', value: maya.company, to: to.business },
    { key: 'one', icon: 'seal-check', label: beckonOne.name, value: `Join · ${beckonOne.price}/mo`, to: to.one },
  ] as (Row & { value: string })[],
  rides: [
    { key: 'places', icon: 'map-pin', label: 'Saved places', to: to.places },
    { key: 'preferences', icon: 'sliders-horizontal', label: 'Ride preferences', to: to.preferences },
    { key: 'safety', icon: 'shield-check', label: 'Safety', to: to.safety },
  ] as Row[],
  app: [
    { key: 'notifications', icon: 'bell', label: 'Notifications', to: to.notifications },
    { key: 'appearance', icon: 'circle-half', label: 'Appearance', to: to.appearance },
    { key: 'privacy', icon: 'lock-simple', label: 'Privacy', to: to.privacy },
    { key: 'help', icon: 'chat-circle-dots', label: 'Help', to: to.help },
    { key: 'about', icon: 'info', label: 'About', to: to.about },
  ] as Row[],
  /** The last card (an app addition, now in Figma too): the iOS Extras previews, and Sign out (a danger row, back to the kit picker). */
  more: {
    extras: { icon: 'device-mobile' as IconName, label: 'Widgets & Watch' },
    signOut: { icon: 'sign-out' as IconName, label: 'Sign out' },
  },
};

/** 02 Personal info (2:07 PM). */
export const personal = {
  title: 'Personal info',
  changePhoto: 'Change photo',
  fields: [
    { key: 'name', label: 'Name', icon: 'user', value: maya.name },
    { key: 'email', label: 'Email', icon: 'envelope', value: maya.email, keyboard: 'email-address' },
    { key: 'phone', label: 'Phone', icon: 'phone', value: maya.phone, keyboard: 'phone-pad', helper: 'Drivers see a masked number, never your real one.' },
    { key: 'work', label: 'Work', icon: 'briefcase', value: maya.company, helper: 'Rides home from work can go on your Business profile.' },
  ] as { key: string; label: string; icon: IconName; value: string; keyboard?: 'email-address' | 'phone-pad'; helper?: string }[],
  save: 'Save',
};

type PlaceItem = { key: string; type: PlaceType; icon?: IconName; title: string; subtitle: string; trailing?: string };

/** 03 Saved places (2:08 PM): Home, Work and the usual pickup, then the other places with their distances from home. */
export const savedPlaces = {
  title: 'Saved places',
  mine: [
    { key: 'home', type: 'home', title: places.home.name, subtitle: places.home.address },
    { key: 'work', type: 'work', title: places.work.name, subtitle: places.work.address },
    { key: 'pickup', type: 'recent', icon: 'map-pin', title: 'Usual pickup', subtitle: places.pickup.address, trailing: '1 min walk' },
  ] as PlaceItem[],
  otherLabel: 'Other places',
  others: [
    { key: 'pike', type: 'recent', icon: 'storefront', title: places.pikePlace.name, subtitle: places.pikePlace.address, trailing: places.pikePlace.distance },
    { key: 'king', type: 'recent', icon: 'train-simple', title: places.kingStreet.name, subtitle: places.kingStreet.address, trailing: places.kingStreet.distance },
    { key: 'volunteer', type: 'recent', icon: 'tree', title: places.volunteerPark.name, subtitle: places.volunteerPark.address, trailing: places.volunteerPark.distance },
    { key: 'cal', type: 'recent', icon: 'plant', title: places.calAnderson.name, subtitle: places.calAnderson.address, trailing: places.calAnderson.distance },
  ] as PlaceItem[],
  add: { icon: 'plus' as IconName, label: 'Add a place' },
};

type Hero = { kicker: string; title: string; detail: string; photo: ImageKey };

/** 04 Business profile (2:10 PM): Lakeline Studio covers rides home from work after 6 PM, Mon–Fri. */
export const business = {
  title: 'Business profile',
  hero: { kicker: 'Business profile', title: maya.company, detail: maya.business.title, photo: 'photoLakelineStudio' } as Hero,
  details: [
    { key: 'pays', icon: 'receipt', label: 'Pays with', value: maya.business.billing },
    { key: 'receipts', icon: 'envelope', label: 'Receipts to', value: maya.business.receipts },
    { key: 'address', icon: 'buildings', label: 'Work address', value: maya.business.address },
    { key: 'note', icon: 'note-pencil', label: 'Expense note', value: maya.business.expenseNote },
  ] as (Row & { value: string })[],
  policyLabel: 'What Lakeline covers',
  policy: { icon: 'moon' as IconName, title: 'Rides home after 6 PM', subtitle: 'From Work to Home, Monday to Friday' },
  auto: { key: 'businessAuto', icon: 'sparkle' as IconName, label: 'Use it automatically' },
  month: { icon: 'chart-bar' as IconName, label: 'November so far', value: wallet.business.november },
};

/** 05 Beckon One (2:12 PM): the offer (Maya isn't a member yet), $9.99 a month. */
export const one = {
  hero: { kicker: 'Membership', title: beckonOne.name, detail: `${beckonOne.price} a month · cancel anytime`, photo: 'photoSeattleDowntownDusk' } as Hero,
  perks: [
    { key: 'fee', icon: 'tag', title: 'No booking fee', subtitle: 'Save $2.00 on every ride' },
    { key: 'comfort', icon: 'percent', title: '10% off Comfort', subtitle: 'On every Comfort ride, any time of day' },
    { key: 'airport', icon: 'airplane-takeoff', title: 'Priority airport pickups', subtitle: 'Matched first at SEA' },
  ] as { key: string; icon: IconName; title: string; subtitle: string }[],
  plan: { title: beckonOne.name, badge: 'Cancel anytime', subtitle: beckonOne.short, amount: beckonOne.price, period: beckonOne.period },
  fine: `Billed monthly to ${maya.card}. Cancel anytime in Account.`,
  join: `Join for ${beckonOne.price}/month`,
};

/** 06 Ride preferences (2:14 PM): Quiet ride and Help with bags, Warmer, Standard from the usual corner; no pet or wheelchair. */
export const preferences = {
  title: 'Ride preferences',
  intro: 'Your driver sees these when they accept your ride.',
  options: [
    { key: 'quiet', icon: 'speaker-simple-x', title: 'Quiet ride', subtitle: 'Your driver keeps the chat to a minimum' },
    { key: 'bags', icon: 'suitcase', title: 'Help with bags', subtitle: 'Your driver helps with your bags' },
  ] as { key: string; icon: IconName; title: string; subtitle: string }[],
  temperatureLabel: 'Temperature',
  temperatures: ['Cooler', 'No preference', 'Warmer'],
  defaultsLabel: 'Defaults',
  defaults: [
    { key: 'type', icon: 'car-profile', label: 'Ride type', value: maya.preferences.defaultRide },
    { key: 'pickup', icon: 'map-pin', label: 'Pickup spot', value: maya.preferences.pickup },
  ] as (Row & { value: string })[],
  alsoLabel: 'Also',
  also: [
    { key: 'pet', icon: 'paw-print', label: 'Riding with a pet' },
    { key: 'wheelchair', icon: 'wheelchair', label: 'Wheelchair-accessible ride' },
  ] as Row[],
  save: 'Save',
};

/** 07 Safety (2:15 PM): Jordan is the trusted contact, the ride PIN is on, trips are shared with him automatically after 9 PM. */
export const safety = {
  title: 'Safety',
  header: { title: 'Help is one tap away', detail: 'On every ride, day or night.' },
  trusted: { title: 'Trusted contacts', subtitle: maya.safety.trustedContact },
  pin: { title: 'Ride PIN · On', subtitle: 'Ask for a PIN before every ride' },
  emergency: { title: 'Call 911', subtitle: 'Emergency help with your live location' },
  sharingLabel: 'Sharing',
  share: { icon: 'share-network' as IconName, title: 'Share trip status', subtitle: maya.safety.shareTrip },
  text: { key: 'textInstead', icon: 'chat-circle-text' as IconName, label: 'Text instead of calling' },
  before: { icon: 'car-profile' as IconName, title: 'Check the plate, then say your PIN', subtitle: 'Your driver can’t start the trip without it.' },
};

/** 08 Notifications (2:16 PM). */
export const notificationSettings = {
  title: 'Notifications',
  groups: [
    {
      key: 'rides',
      label: 'Rides',
      rows: [
        { key: 'tripUpdates', icon: 'bell', label: 'Trip updates' },
        { key: 'leaveBy', icon: 'clock', label: 'Leave-by alerts' },
        { key: 'reminders', icon: 'calendar-check', label: 'Scheduled ride reminders' },
      ],
      note: 'Leave-by alerts come from Ask Beckon, like “Leave by 4:30 to beat I-5 traffic.”',
    },
    {
      key: 'receipts',
      label: 'Receipts',
      rows: [
        { key: 'receiptsEmail', icon: 'envelope', label: 'Receipts by email' },
        { key: 'statements', icon: 'briefcase', label: 'Business statements' },
      ],
    },
    { key: 'offers', label: 'Offers', rows: [{ key: 'offers', icon: 'tag', label: 'Offers and Beckon One' }] },
  ] as { key: string; label: string; rows: Row[]; note?: string }[],
};

/** 09 Appearance (2:17 PM): theme Automatic, app icon Blue. */
export const appearance = {
  title: 'Appearance',
  themeLabel: 'Theme',
  themes: [
    { key: 'light', label: 'Light' },
    { key: 'dark', label: 'Dark' },
    { key: 'system', label: 'Automatic' },
  ] as { key: Appearance; label: string }[],
  iconLabel: 'App icon',
  icons: [
    { key: 'blue', label: 'Blue' },
    { key: 'paper', label: 'Paper' },
    { key: 'night', label: 'Night' },
    { key: 'mono', label: 'Mono' },
  ] as { key: AppIconLook; label: string }[],
  iconNote: 'The icon changes on your Home Screen right away.',
};

/** 10 Privacy (2:18 PM). Below Figma's frame (an app addition): Security's Face ID lock (Auth · 08). */
export const privacy = {
  title: 'Privacy',
  locationLabel: 'Location',
  access: { icon: 'navigation-arrow' as IconName, label: 'Location access', value: 'While using' },
  precise: { key: 'precise', icon: 'crosshair' as IconName, label: 'Precise location' },
  locationNote: 'Drivers see your pickup spot only during a ride.',
  askLabel: 'Ask Beckon',
  knows: { icon: 'sparkle' as IconName, label: 'What Beckon knows' },
  learn: { key: 'learn', icon: 'brain' as IconName, label: 'Learn from my rides' },
  dataLabel: 'Your data',
  personalized: { key: 'personalized', icon: 'tag' as IconName, label: 'Personalized offers' },
  download: { icon: 'download-simple' as IconName, label: 'Download my data' },
  delete: { icon: 'trash' as IconName, label: 'Delete account' },
  /** App-only copy: Delete account asks first, then signs out to the kit picker. */
  deleteAlert: {
    title: 'Delete your account?',
    message: 'Your rides, saved places and cards go too. You can’t undo this.',
    confirm: 'Delete account',
    cancel: 'Cancel',
  },
  securityLabel: 'Security',
  faceId: { icon: 'scan' as IconName, label: 'Face ID lock', note: 'Beckon asks for Face ID when you come back to it.' },
};

const thursday = trips.find((t) => t.id === 'thu')!;

/** 11 Help (2:19 PM): the last trip is Thursday's Work → Home (Comfort, billed to Lakeline Studio). */
export const help = {
  title: 'Help',
  search: 'Search help',
  lastTripLabel: 'Your last trip',
  lastTrip: { when: thursday.when, route: `${thursday.from} → ${thursday.to} · ${thursday.type}`, price: thursday.price, status: thursday.note ?? 'Business' },
  getHelp: { icon: 'chat-circle-dots' as IconName, label: 'Get help with this trip' },
  topicsLabel: 'Topics',
  topics: [
    { key: 'lost', icon: 'umbrella', label: 'Lost an item', to: to.lostItem },
    { key: 'fares', icon: 'receipt', label: 'Fares and charges' },
    { key: 'safety', icon: 'shield-check', label: 'Safety', to: to.safety },
    { key: 'business', icon: 'briefcase', label: 'Business profile', to: to.business },
    { key: 'one', icon: 'seal-check', label: beckonOne.name, to: to.one },
  ] as Row[],
  chat: 'Chat with us',
};

/** 12 About (2:20 PM). */
export const about = {
  title: 'About',
  wordmark: 'beckon',
  version: 'Version 1.0.0',
  rows: [
    { key: 'rate', icon: 'star', label: 'Rate Beckon' },
    { key: 'terms', icon: 'file-text', label: 'Terms of service' },
    { key: 'policy', icon: 'lock-simple', label: 'Privacy policy' },
    { key: 'licenses', icon: 'book-open', label: 'Licenses' },
  ] as Row[],
  mapData: { icon: 'map-trifold' as IconName, label: 'Map data', value: 'OpenStreetMap' },
  mapNote: 'Map data © OpenStreetMap contributors.',
  madeIn: 'Made in Seattle',
};

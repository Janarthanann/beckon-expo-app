/**
 * The app's photos: the 14 of Figma's `_Photos Beckon (source)` (Components page, 20069:591) that the screens show, all CC0 from
 * Wikimedia Commons, at the resolution Figma holds (800 px; the dusk skyline 1200). Sources and licences: `assets/images/SOURCES.json`.
 * Keys are the Figma names in camelCase (`avatar/maya` → `images.avatarMaya`, `photo/seattle-downtown-dusk` →
 * `images.photoSeattleDowntownDusk`). The people in the story are fictional; the portraits are CC0 photos of adults.
 */
export const images = {
  // The people: Maya (the rider), Elena (the driver), Jordan (Maya's brother), Elena's earlier riders and two reviewers.
  avatarMaya: require('../../assets/images/avatar-maya.jpg'),
  avatarElena: require('../../assets/images/avatar-elena.jpg'),
  avatarJordan: require('../../assets/images/avatar-jordan.jpg'),
  /** Ines, Elena's 2:18 PM rider (Bellevue → Capitol Hill). */
  avatarRider1: require('../../assets/images/avatar-rider-1.jpg'),
  /** Marcus, Elena's 2:52 PM rider (Capitol Hill → Pioneer Square). */
  avatarRider2: require('../../assets/images/avatar-rider-2.jpg'),
  /** Jess, Elena's 3:11 PM rider (Pioneer Square → First Hill). */
  avatarRider3: require('../../assets/images/avatar-rider-3.jpg'),
  /** Priya, Elena's 1:31 PM rider and today's reviewer. */
  avatarReviewer1: require('../../assets/images/avatar-reviewer-1.jpg'),
  /** Walt, Thursday's reviewer. */
  avatarReviewer2: require('../../assets/images/avatar-reviewer-2.jpg'),
  // Places and rides.
  /** Downtown Seattle at dusk, looking south from Belltown (Launch 02 Welcome, Account 05 Beckon One). */
  photoSeattleDowntownDusk: require('../../assets/images/photo-seattle-downtown-dusk.jpg'),
  /** A rainy city street at night (stands in for a rainy Capitol Hill street). */
  photoRainyStreet: require('../../assets/images/photo-rainy-street.jpg'),
  /** The Lakeline Studio office (Business profile). */
  photoLakelineStudio: require('../../assets/images/photo-lakeline-studio.jpg'),
  /** A car's back seat (Comfort details). */
  photoBackSeat: require('../../assets/images/photo-back-seat.jpg'),
  /** Rain on a windshield (Beckon One, onboarding). */
  photoRainyWindshield: require('../../assets/images/photo-rainy-windshield.jpg'),
  /** A traveller with a roller suitcase (Help with bags, airport rides). */
  photoTravelerSuitcase: require('../../assets/images/photo-traveler-suitcase.jpg'),
  /** The Apple Watch frame the Watch previews draw their 208 × 248 screen in (at (46, 91)). */
  watchFrame: require('../../assets/images/watch-frame.png'),
} as const;

export type ImageKey = keyof typeof images;

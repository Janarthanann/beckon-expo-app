import { create } from 'zustand';
import type { Href } from 'expo-router';

/**
 * What the Live Bar shows: nothing, the driver on the way (Home 02, Elena 3 min away) or the trip (Home 03, arriving at SEA 4:54 PM).
 * Figma `Live Bar` 18051:1191, State = Driver on the way | On trip.
 */
export type LiveState = 'none' | 'driverOnTheWay' | 'onTrip';

type State = {
  live: LiveState;
  /** Where tapping the bar goes (the Your ride step it belongs to); set by the flow that starts it. */
  href?: Href;
  setLive: (live: LiveState, href?: Href) => void;
};

/**
 * The Live Bar's state: while it isn't `none`, the bar floats 12pt above the rider tab bar on every rider tab (the tabs layout draws
 * it) and tab screens leave `LIVE_BAR_CLEARANCE` under their content. In memory, so a fresh launch shows Home 01 (no bar). Request a
 * ride sets `driverOnTheWay` once Elena accepts, Your ride sets `onTrip` after pickup and `none` at drop-off.
 */
export const useLive = create<State>((set) => ({
  live: 'none',
  href: undefined,
  setLive: (live, href) => set({ live, href }),
}));

import { create } from 'zustand';
import { driverDay } from '@/data/story';

/** Elena's status on the Drive tab (Driver · Getting started 06 Go online, 07 Online, waiting, 08 Break). */
export type ShiftStatus = 'offline' | 'online' | 'break';

/**
 * Where Maya's SEA trip is (Driver · Driving 01–08): no request yet, the request ringing, on the way to the pickup, waiting at it, on
 * the trip, in the Departures lane, at the drop-off, complete.
 */
export type TripStep = 'none' | 'request' | 'toPickup' | 'arrived' | 'onTrip' | 'departures' | 'dropOff' | 'complete';

type State = {
  status: ShiftStatus;
  step: TripStep;
  /** The SEA trip is done: Drive shows $219.10 · 10 trips (`useShiftToday`). */
  tripDone: boolean;
  /** Elena joined the SEA queue after the drop-off (#14, about 22 min; Driving 08 "Join SEA queue"). */
  inQueue: boolean;
  /** She let the request pass (Decline, or the ring ran out): no new request until she goes online again. */
  passed: boolean;
  /** Go online (Drive's Go online, Break's Go online now): the request comes in on Drive a few seconds later, until the trip is done. */
  goOnline: () => void;
  /** Decline, or the ring ran out: back to waiting, with no new request until she goes offline and online again. */
  passRequest: () => void;
  /** Go offline (Drive's Go offline, Trip complete's Go offline): no requests. */
  goOffline: () => void;
  /** Take a break (tap the Online status pill on Drive): requests paused, online time frozen. */
  takeBreak: () => void;
  /** Set the shift's status as a link asks (`/driver/drive?state=online|break|offline`). */
  setStatus: (status: ShiftStatus) => void;
  /** Move the SEA trip along (each Driving screen sets its own step when it opens). */
  setStep: (step: TripStep) => void;
  /** Swipe to end trip (Driving 07): the trip pays $35.10 ($29.10 + $6.00 tip) and today becomes $219.10 · 10 trips. */
  completeTrip: () => void;
  /** Join SEA queue (Driving 08). */
  joinQueue: () => void;
  /** Back to the story's first state (a fresh launch: offline at 4:18, $184.00 · 9 trips). */
  reset: () => void;
};

const START = { status: 'offline' as ShiftStatus, step: 'none' as TripStep, tripDone: false, inQueue: false, passed: false };

/**
 * The driver app's shift (Beckon Driver, Elena's Friday): her status on Drive, where Maya's SEA trip is, and whether it's done. In memory,
 * so a fresh launch shows the Figma states: offline at 4:18 with $184.00 · 9 trips · 5 h 12 m online (Drive 06).
 * - Going online sends Maya's 4:25 request to Drive after a few seconds (Drive pushes `/driver/trip`, the 15-second ring); Accept runs
 *   the Driving flow, and Swipe to end trip (`completeTrip`) makes today $219.10 · 10 trips (Drive reads `useShiftToday`). Earnings is a
 *   history screen: it always shows the day after the trip (Figma's 4:58 numbers), whatever the shift.
 *   Letting it pass (Decline, or the ring running out) leaves her online and waiting; it comes in again once she goes offline and online.
 * - Read it with a selector: `useShift((s) => s.status)`; the numbers for "today" come from `useShiftToday()`.
 */
export const useShift = create<State>((set) => ({
  ...START,
  goOnline: () => set((s) => (s.status === 'online' ? {} : { status: 'online', passed: false })),
  passRequest: () => set({ step: 'none', passed: true }),
  goOffline: () => set((s) => ({ status: 'offline', step: s.step === 'request' ? 'none' : s.step, inQueue: false })),
  takeBreak: () => set((s) => ({ status: 'break', step: s.step === 'request' ? 'none' : s.step })),
  setStatus: (status) =>
    set((s) => ({ status, step: status !== 'online' && s.step === 'request' ? 'none' : s.step, passed: status === 'online' && s.status !== 'online' ? false : s.passed })),
  setStep: (step) => set({ step }),
  completeTrip: () => set({ step: 'complete', tripDone: true, status: 'online' }),
  joinQueue: () => set({ inQueue: true, status: 'online' }),
  reset: () => set(START),
}));

/** Today's numbers for a shift: before the SEA trip, $184.00 · 9 trips; after it, $219.10 · 10 trips (5 h 51 m online at 4:58). */
export type ShiftToday = { total: number; trips: number; online: string };

/**
 * Today's earnings, trips and online time as the shift stands (Drive's top pill and sheet):
 * - before the SEA trip: $184.00 · 9 trips, 5 h 12 m online (offline at 4:18, or frozen on the 3:30 break), 5 h 14 m online and waiting
 *   at 4:21;
 * - after it: $219.10 · 10 trips, 5 h 51 m online (the Today screen at 4:58).
 */
export function shiftToday(s: Pick<State, 'status' | 'tripDone'>): ShiftToday {
  if (s.tripDone) return { total: driverDay.after.total, trips: driverDay.after.trips, online: driverDay.after.online };
  return { total: driverDay.before.total, trips: driverDay.before.trips, online: s.status === 'online' ? driverDay.waiting.online : driverDay.before.online };
}

/** `shiftToday` for the current shift, re-rendering when it changes. */
export function useShiftToday(): ShiftToday {
  const status = useShift((s) => s.status);
  const tripDone = useShift((s) => s.tripDone);
  return shiftToday({ status, tripDone });
}

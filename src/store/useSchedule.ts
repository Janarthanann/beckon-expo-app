import { create } from 'zustand';
import { scheduledRides, type PinWhen, type RiderId, type ScheduledRideId } from '@/data/schedule';

type Ride = { day: number; time: string };

type State = {
  /** The scheduled rides' day and pickup time (the return trip from Schedule a ride, the Monday rides from Change ride). */
  rides: Record<ScheduledRideId, Ride>;
  /** Rides cancelled with Cancel a scheduled ride (11). */
  cancelled: Partial<Record<ScheduledRideId, true>>;
  /** Schedule a ride's pick (day and time), until Return trip's "Reserve Comfort" books it. */
  draft?: Ride;
  /** Book for someone else (04): who's riding, and whether Jordan gets the trip by text. */
  rider: RiderId;
  textUpdates: boolean;
  /** Share trip status (05): Jordan ticked. */
  shareJordan: boolean;
  /** Trusted contacts (06): share automatically on rides after 9 PM (on) and on every ride (off). */
  afterNine: boolean;
  everyRide: boolean;
  /** Family profile (07): tell me when Jordan rides. */
  tellMe: boolean;
  /** Ride PIN (08): use a PIN, and when. */
  usePin: boolean;
  pinWhen: PinWhen;
  setDraft: (draft: Ride) => void;
  /** Books the draft as the return trip. */
  reserve: () => void;
  setTime: (id: ScheduledRideId, time: string) => void;
  cancel: (id: ScheduledRideId) => void;
  set: (patch: Partial<Pick<State, 'rider' | 'textUpdates' | 'shareJordan' | 'afterNine' | 'everyRide' | 'tellMe' | 'usePin' | 'pinWhen'>>) => void;
};

const ride = (id: ScheduledRideId): Ride => ({ day: scheduledRides[id].day, time: scheduledRides[id].time });

/**
 * Schedule & share's choices, in memory, so a fresh launch shows the Figma states: the return trip Sun, Nov 29 at 3:15 PM, the usual
 * Monday ride at 8:40 AM, nothing cancelled, Jordan riding (04) and ticked (05), sharing after 9 PM, telling Maya when Jordan rides,
 * and a PIN on every ride. Activity's Upcoming reads the return trip from here too.
 */
export const useSchedule = create<State>((set) => ({
  rides: { monday23: ride('monday23'), return: ride('return'), monday30: ride('monday30') },
  cancelled: {},
  draft: undefined,
  rider: 'jordan',
  textUpdates: true,
  shareJordan: true,
  afterNine: true,
  everyRide: false,
  tellMe: true,
  usePin: true,
  pinWhen: 'every',
  setDraft: (draft) => set({ draft }),
  reserve: () => set((s) => (s.draft ? { rides: { ...s.rides, return: s.draft }, cancelled: { ...s.cancelled, return: undefined }, draft: undefined } : {})),
  setTime: (id, time) => set((s) => ({ rides: { ...s.rides, [id]: { ...s.rides[id], time } } })),
  cancel: (id) => set((s) => ({ cancelled: { ...s.cancelled, [id]: true } })),
  set: (patch) => set(patch),
}));

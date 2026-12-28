import { create } from 'zustand';

export type NotifyKey = 'trips' | 'reminders' | 'offers';
export type AccessKey = 'wheelchair' | 'serviceAnimal' | 'textInstead' | 'extraTime';
export type PreferenceKey = 'quietRide' | 'helpWithBags';

type State = {
  /** 02 Notifications: trip updates and ride reminders on, offers off. */
  notify: Record<NotifyKey, boolean>;
  /** 04 Payment: Card •• 4417 or Apple Pay. */
  payment: 'card' | 'applePay';
  /** 05 Ride preferences: Quiet ride and Help with bags (each on or off), and the temperature (0 Cooler, 1 No preference, 2 Warmer). */
  preferences: Record<PreferenceKey, boolean>;
  temperature: number;
  /** 06 Safety: ask for a ride PIN. */
  ridePin: boolean;
  /** 08 Accessibility: only "Text instead of calling" is on. */
  access: Record<AccessKey, boolean>;
  setNotify: (key: NotifyKey, on: boolean) => void;
  setPayment: (payment: State['payment']) => void;
  togglePreference: (key: PreferenceKey) => void;
  setTemperature: (temperature: number) => void;
  setRidePin: (on: boolean) => void;
  setAccess: (key: AccessKey, on: boolean) => void;
};

/** Maya's first setup (Onboarding, Sun Nov 8), in memory: every launch starts from the Figma states. */
export const useOnboarding = create<State>((set) => ({
  notify: { trips: true, reminders: true, offers: false },
  payment: 'card',
  preferences: { quietRide: true, helpWithBags: true },
  temperature: 2,
  ridePin: true,
  access: { wheelchair: false, serviceAnimal: false, textInstead: true, extraTime: false },
  setNotify: (key, on) => set((s) => ({ notify: { ...s.notify, [key]: on } })),
  setPayment: (payment) => set({ payment }),
  togglePreference: (key) => set((s) => ({ preferences: { ...s.preferences, [key]: !s.preferences[key] } })),
  setTemperature: (temperature) => set({ temperature }),
  setRidePin: (ridePin) => set({ ridePin }),
  setAccess: (key, on) => set((s) => ({ access: { ...s.access, [key]: on } })),
}));

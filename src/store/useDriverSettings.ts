import { create } from 'zustand';
import { settings, type DriverSwitch } from '@/data/earnings';

type State = {
  /** Driver · Earnings & account 08 Settings' switches: new request sound, airport requests, trips over 45 min, avoid tolls. */
  on: Record<DriverSwitch, boolean>;
  set: (key: DriverSwitch, on: boolean) => void;
};

/** The driver's Settings switches, in memory: a fresh launch shows Figma's (sound and airport requests on, the other two off). */
export const useDriverSettings = create<State>((set) => ({
  on: { ...settings.defaults },
  set: (key, on) => set((s) => ({ on: { ...s.on, [key]: on } })),
}));

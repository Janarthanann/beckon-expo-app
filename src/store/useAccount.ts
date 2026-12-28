import { create } from 'zustand';
import type { AppIconLook } from '@/components/AppIcon';

/**
 * Account's switches and choices (Account · 04, 06–10), in memory: a fresh launch shows the Figma states. The theme lives in
 * `useAppearance` (it switches the whole app) and the Face ID lock in `usePrivacy` (kept across launches).
 */
type State = {
  /** Every switch, by its row key (Business profile, Ride preferences, Safety, Notifications, Privacy). */
  switches: Record<string, boolean>;
  /** Account · 06: Quiet ride and Help with bags (Option Cards that toggle; both on). */
  options: string[];
  /** Account · 06: Cooler · No preference · Warmer (Warmer = 2). */
  temperature: number;
  /** Account · 09: the app icon look, shown as picked (Expo Go can't change the real icon). iOS Extras' Home Screens draw it too. */
  appIcon: AppIconLook;
  setSwitch: (key: string, on: boolean) => void;
  toggleOption: (key: string) => void;
  setTemperature: (index: number) => void;
  setAppIcon: (look: AppIconLook) => void;
};

export const useAccount = create<State>((set) => ({
  switches: {
    // Business profile (04): rides home from work go on Lakeline Studio automatically.
    businessAuto: true,
    // Ride preferences (06): pet and wheelchair options off.
    pet: false,
    wheelchair: false,
    // Safety (07).
    textInstead: true,
    // Notifications (08): everything on but offers.
    tripUpdates: true,
    leaveBy: true,
    reminders: true,
    receiptsEmail: true,
    statements: true,
    offers: false,
    // Privacy (10).
    precise: true,
    learn: true,
    personalized: false,
  },
  options: ['quiet', 'bags'],
  temperature: 2,
  appIcon: 'blue',
  setSwitch: (key, on) => set((s) => ({ switches: { ...s.switches, [key]: on } })),
  toggleOption: (key) => set((s) => ({ options: s.options.includes(key) ? s.options.filter((k) => k !== key) : [...s.options, key] })),
  setTemperature: (temperature) => set({ temperature }),
  setAppIcon: (appIcon) => set({ appIcon }),
}));

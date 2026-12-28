import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { appStorage } from './persist';

type State = {
  /**
   * Beckon's optional Face ID lock (Auth · 08), turned on in Account › Privacy ›
   * Security. Off by default; kept across launches.
   */
  lock: boolean;
  setLock: (on: boolean) => void;
};

/** The customer app's privacy settings that outlive a launch: the Face ID lock. */
export const usePrivacy = create<State>()(
  persist(
    (set) => ({
      lock: false,
      setLock: (lock) => set({ lock }),
    }),
    { name: 'beckon-privacy', storage: appStorage, version: 1, partialize: (s) => ({ lock: s.lock }) },
  ),
);

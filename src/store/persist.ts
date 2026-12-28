import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

/**
 * Where the persisted store keeps its flag (the Face ID lock): AsyncStorage, which is in
 * Expo Go and uses `localStorage` on the web. There's no storage while the web build renders on the server, so the stores
 * keep their defaults there.
 */
export const appStorage = createJSONStorage(() => {
  if (typeof window === 'undefined') throw new Error('No storage while rendering on the server');
  return AsyncStorage;
});

/** A persisted store. Without storage (the web build's server render) zustand leaves out `persist`: nothing to wait for. */
type Persisted = { persist?: { hasHydrated: () => boolean; onFinishHydration: (fn: () => void) => () => void } };
const hydrated = (s: Persisted) => s.persist?.hasHydrated() ?? true;

/**
 * True once every persisted store has read its saved state (one quick read at launch), so the first screen already knows whether
 * the Face ID lock is on. A cap lets the app open anyway if the storage never answers.
 */
export function useHydrated(stores: Persisted[], cap = 1200) {
  const [done, setDone] = useState(() => stores.every(hydrated));
  useEffect(() => {
    if (done) return;
    const check = () => {
      if (stores.every(hydrated)) setDone(true);
    };
    const offs = stores.map((s) => s.persist?.onFinishHydration(check) ?? (() => {}));
    check();
    const timer = setTimeout(() => setDone(true), cap);
    return () => {
      offs.forEach((off) => off());
      clearTimeout(timer);
    };
    // The stores are module singletons.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, cap]);
  return done;
}

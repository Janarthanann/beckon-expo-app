import { create } from 'zustand';
import type { RidePayMethod } from '@/data/ride';
import type { RideTypeId } from '@/data/story';

type State = {
  /** The ride picked on 01 Ride options (Standard at 4:24). */
  type: RideTypeId;
  /** How Maya pays (07 Payment picker): Card •• 4417 · Personal. */
  method: RidePayMethod;
  /** 07's "Use Beckon Cash" (off). */
  useCash: boolean;
  /** COMFORT5 saved on 08 (it's in her Wallet from then on). */
  promoSaved: boolean;
  /** COMFORT5 applied: Comfort at $41.90 (08's "Switch to Comfort"). */
  promoApplied: boolean;
  /** 05's alert is open: 01 lifts the map credit above it (Figma 05). */
  notice: boolean;
  setType: (type: RideTypeId) => void;
  setMethod: (method: RidePayMethod) => void;
  setUseCash: (on: boolean) => void;
  savePromo: (apply?: boolean) => void;
  setNotice: (open: boolean) => void;
};

/**
 * Request a ride's choices, in memory (a fresh launch shows Figma's 4:24 states): the ride type, the payment method, Beckon Cash, the
 * COMFORT5 code and whether 05's alert is up.
 */
export const useRide = create<State>((set) => ({
  type: 'standard',
  method: 'card',
  useCash: false,
  promoSaved: false,
  promoApplied: false,
  notice: false,
  setType: (type) => set({ type }),
  setMethod: (method) => set({ method }),
  setUseCash: (useCash) => set({ useCash }),
  savePromo: (apply = false) => set((s) => ({ promoSaved: true, promoApplied: apply || s.promoApplied, type: apply ? 'comfort' : s.type })),
  setNotice: (notice) => set({ notice }),
}));

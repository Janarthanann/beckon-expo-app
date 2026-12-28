import { create } from 'zustand';
import { rateRide, TIP_AMOUNTS, type TipOption } from '@/data/trip';

type State = {
  /** 1–5 stars (Figma 07: 5). */
  stars: number;
  /** The selected compliments ("Smooth driving", "Helped with bags"). */
  compliments: readonly string[];
  /** The Tip Selector's choice ($3 / $5 / $6; Custom has no designed screen). */
  tip: Exclude<TipOption, 'Custom'>;
  note: string;
  setStars: (stars: number) => void;
  toggleCompliment: (compliment: string) => void;
  setTip: (tip: Exclude<TipOption, 'Custom'>) => void;
  setNote: (note: string) => void;
};

/**
 * Your ride's rating and tip (07 Rate & tip → 08 Receipt): the receipt adds the tip Maya chose to the $38.20 fare and says how she
 * rated Elena. In memory, so a fresh launch shows Figma's 5★, "Smooth driving" + "Helped with bags" and the $6.00 tip ($44.20).
 */
export const useTrip = create<State>((set) => ({
  stars: rateRide.defaults.stars,
  compliments: rateRide.defaults.compliments,
  tip: rateRide.defaults.tip,
  note: rateRide.defaults.note,
  setStars: (stars) => set({ stars }),
  toggleCompliment: (compliment) =>
    set((s) => ({ compliments: s.compliments.includes(compliment) ? s.compliments.filter((c) => c !== compliment) : [...s.compliments, compliment] })),
  setTip: (tip) => set({ tip }),
  setNote: (note) => set({ note }),
}));

/** The tip in dollars for a choice. */
export const tipAmount = (tip: Exclude<TipOption, 'Custom'>) => TIP_AMOUNTS[tip];

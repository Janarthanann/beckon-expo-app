import { create } from 'zustand';

type State = {
  /** 03 Add card adds the Travel card •• 6120 (5:13); before it, the wallet has Card •• 4417, Apple Pay and Lakeline Studio. */
  travelCard: boolean;
  /** Beckon Cash: $25.00 from the gift card (+$25.00 if Maya tops up with Apple Pay after 09's decline). */
  cash: number;
  toppedUp: boolean;
  /** 05's "Use Beckon Cash first" (off). */
  cashFirst: boolean;
  /** 04's "Ask for an expense note" (on). */
  expenseNote: boolean;
  /** 10's default tip ($6) and its switches (both on). */
  tip: string;
  askTip: boolean;
  rememberTip: boolean;
  /** 08: split with Jordan (ticked); the request, once sent; the toast back on Receipts, until it's shown. */
  splitWithJordan: boolean;
  splitSent: boolean;
  splitToast: boolean;
  addTravelCard: () => void;
  topUpWithApplePay: () => void;
  setCashFirst: (on: boolean) => void;
  setExpenseNote: (on: boolean) => void;
  setTip: (tip: string) => void;
  setAskTip: (on: boolean) => void;
  setRememberTip: (on: boolean) => void;
  setSplitWithJordan: (on: boolean) => void;
  sendSplit: () => void;
  splitToastSeen: () => void;
};

/** Payment's state, in memory (a fresh launch shows Figma's 5:12 wallet). */
export const useWallet = create<State>((set) => ({
  travelCard: false,
  cash: 25,
  toppedUp: false,
  cashFirst: false,
  expenseNote: true,
  tip: '$6',
  askTip: true,
  rememberTip: true,
  splitWithJordan: true,
  splitSent: false,
  splitToast: false,
  addTravelCard: () => set({ travelCard: true }),
  topUpWithApplePay: () => set((s) => (s.toppedUp ? s : { cash: s.cash + 25, toppedUp: true })),
  setCashFirst: (cashFirst) => set({ cashFirst }),
  setExpenseNote: (expenseNote) => set({ expenseNote }),
  setTip: (tip) => set({ tip }),
  setAskTip: (askTip) => set({ askTip }),
  setRememberTip: (rememberTip) => set({ rememberTip }),
  setSplitWithJordan: (splitWithJordan) => set({ splitWithJordan }),
  sendSplit: () => set({ splitSent: true, splitToast: true }),
  splitToastSeen: () => set({ splitToast: false }),
}));

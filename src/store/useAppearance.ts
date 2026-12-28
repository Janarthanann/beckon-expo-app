import { create } from 'zustand';

export type Appearance = 'system' | 'light' | 'dark';

type State = {
  /** Profile › Appearance: follow the device (Auto), or force Light / Dark. */
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
};

export const useAppearance = create<State>((set) => ({
  appearance: 'system',
  setAppearance: (appearance) => set({ appearance }),
}));

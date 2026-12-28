import { create } from 'zustand';
import { phoneStep } from '@/data/auth';

type State = {
  /** The number typed on Auth · 02 Phone; Code and Account found repeat it. */
  phone: string;
  setPhone: (phone: string) => void;
};

/** Auth's state (in memory, so a fresh launch shows the Figma states). */
export const useAuth = create<State>((set) => ({
  phone: phoneStep.value,
  setPhone: (phone) => set({ phone }),
}));

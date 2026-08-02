import { create } from "zustand";

type HeartsModalState = {
  isOpen: boolean;
  heartsLostAt: Date | null;
  open: (heartsLostAt?: Date | null) => void;
  close: () => void;
};

export const useHeartsModal = create<HeartsModalState>((set) => ({
  isOpen: false,
  heartsLostAt: null,
  open: (heartsLostAt = null) => set({ isOpen: true, heartsLostAt }),
  close: () => set({ isOpen: false }),
}));

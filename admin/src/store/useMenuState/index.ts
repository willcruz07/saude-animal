import { create } from 'zustand';

import { TActions, TState } from './types';

export const useMenuState = create<TState & TActions>((set) => ({
  menuIsOpen: false,

  setMenuState(value) {
    set({ menuIsOpen: value });
  },
}));

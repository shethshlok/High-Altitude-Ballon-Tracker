import { create } from 'zustand'

interface CoolifyState {
  enabled: boolean
  toggle: () => void
}

export const useCoolifyState = create<CoolifyState>((set) => ({
  enabled: false,
  toggle: () => set((state) => ({ enabled: !state.enabled }))
}))
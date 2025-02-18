"use client"

import { create } from "zustand"

interface InfoPanelStore {
  isVisible: boolean
  toggle: () => void
  hide: () => void
}

export const useInfoPanel = create<InfoPanelStore>((set) => ({
  isVisible: true,
  toggle: () => set((state) => ({ isVisible: !state.isVisible })),
  hide: () => set({ isVisible: false })
}))

export default function InfoPanel({ className }: { className?: string }) {
  const isVisible = useInfoPanel((state) => state.isVisible)

  if (!isVisible) return null

  return (
    <div className={`${className} p-6 rounded-lg backdrop-blur-md bg-white/10 text-white max-w-sm`}>
      <h2 className="text-2xl font-bold mb-4">High-Altitude Balloon Tracker</h2>
      <p className="mb-4">
        This 3D visualization displays real-time positions of high-altitude balloons around the globe. Interact with the
        globe to explore, and click on balloons for more information.
      </p>
      <ul className="list-disc list-inside mb-4">
        <li>Red balloons indicate higher altitudes</li>
        <li>Blue balloons indicate lower altitudes</li>
        <li>The globe slowly rotates to show global coverage</li>
      </ul>
      <p className="font-semibold">Use your mouse wheel or pinch gestures to zoom in and out of the globe.</p>
    </div>
  )
}


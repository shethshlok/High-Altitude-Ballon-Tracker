"use client"

export default function InfoPanel({ className }: { className?: string }) {
  return (
    <div className={`${className} p-6 rounded-lg backdrop-blur-md bg-white/10 text-white max-w-sm`}>
      <h2 className="text-2xl font-bold mb-4">High-Altitude Balloon Tracker</h2>
      <p className="mb-4">
        This 3D visualization displays real-time positions of high-altitude balloons around the globe.
        Interact with the globe to explore and click on balloons for more details.
      </p>
      <ul className="list-disc list-inside mb-4">
        <li>Red balloons indicate that the balloon's altitude is too low (below 7KM)</li>
        <li>Orange balloons indicate that the balloon's altitude is too high (above 17KM)</li>
        <li>Green balloons indicate the ideal altitude range</li>
        <li>The globe slowly rotates to provide a global perspective</li>
      </ul>
      <p className="font-semibold">Use your mouse wheel or pinch gestures to zoom in and out of the globe.</p>
    </div>
  )
}
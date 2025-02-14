// "use client"

// import { useState, useEffect } from "react"
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
// import { useBalloonData } from "@/hooks/useBalloonData"
// import Link from "next/link"
// import { Button } from "@/components/ui/button"

// const SAFE_ALTITUDE_MIN = 18000 // meters
// const SAFE_ALTITUDE_MAX = 37000 // meters

// export default function GraphPage() {
//   const { balloons } = useBalloonData()
//   const [data, setData] = useState([])

//   useEffect(() => {
//     const interval = setInterval(() => {
//       setData((prevData) => {
//         const newData = [
//           ...prevData,
//           {
//             time: new Date().toLocaleTimeString(),
//             ...balloons.reduce((acc, balloon, index) => {
//               acc[`balloon${index + 1}`] = balloon.altitude
//               return acc
//             }, {}),
//           },
//         ]
//         return newData.slice(-20) // Keep only the last 20 data points
//       })
//     }, 1000)

//     return () => clearInterval(interval)
//   }, [balloons])

//   return (
//     <div className="min-h-screen p-8 bg-gradient-to-br from-gray-900 to-blue-900 text-white">
//       <h1 className="text-3xl font-bold mb-6">Balloon Altitude Graph</h1>
//       <div className="mb-4">
//         <Link href="/">
//           <Button variant="outline">Back to Globe View</Button>
//         </Link>
//       </div>
//       <div className="h-[600px]">
//         <ResponsiveContainer width="100%" height="100%">
//           <LineChart data={data}>
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="time" />
//             <YAxis />
//             <Tooltip />
//             <Legend />
//             {balloons.map((_, index) => (
//               <Line
//                 key={index}
//                 type="monotone"
//                 dataKey={`balloon${index + 1}`}
//                 stroke={`hsl(${(index * 360) / balloons.length}, 100%, 50%)`}
//               />
//             ))}
//             <Line
//               type="monotone"
//               dataKey={() => SAFE_ALTITUDE_MIN}
//               stroke="rgba(255, 255, 255, 0.5)"
//               strokeDasharray="5 5"
//               name="Safe Altitude Min"
//             />
//             <Line
//               type="monotone"
//               dataKey={() => SAFE_ALTITUDE_MAX}
//               stroke="rgba(255, 255, 255, 0.5)"
//               strokeDasharray="5 5"
//               name="Safe Altitude Max"
//             />
//           </LineChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   )
// }


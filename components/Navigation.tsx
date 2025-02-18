"use client"

import Link from "next/link";
import { Globe, BarChart2, Info } from "lucide-react";
import { useInfoPanel } from "./InfoPanel";

const navItems = [
  { href: "/", icon: Globe, label: "Globe View" },
  { href: "/graph", icon: BarChart2, label: "Altitude Graph" },
];

export default function Navigation({ className }: { className?: string }) {
  const toggleInfo = useInfoPanel((state) => state.toggle)
  const isInfoVisible = useInfoPanel((state) => state.isVisible)

  return (
    <nav className={`${className} bg-white/10 backdrop-blur-md rounded-full p-2`}>
      <ul className="flex space-x-2">
        {navItems.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 text-white hover:bg-white/30 transition-transform transform hover:scale-110 active:scale-95">
              <item.icon className="w-6 h-6" />
              <span className="sr-only">{item.label}</span>
            </Link>
          </li>
        ))}
        <li>
          <button 
            onClick={toggleInfo}
            className={`flex items-center justify-center w-12 h-12 rounded-full transition-transform transform hover:scale-110 active:scale-95 ${isInfoVisible ? 'bg-white/30' : 'bg-white/20'} text-white hover:bg-white/30`}
          >
            <Info className="w-6 h-6" />
            <span className="sr-only">Information</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
"use client"

import Link from "next/link";
import { Globe, BarChart2, Zap, History } from "lucide-react";
import { useCoolifyState } from "@/hooks/useCoolifyState";

interface NavItem {
  href: string
  icon: React.ElementType
  label: string
  onClick?: () => void
}

export default function Navigation({ className, onTimelineToggle }: { className?: string, onTimelineToggle?: () => void }) {
  const { enabled: coolifyEnabled, toggle: toggleCoolify } = useCoolifyState();

  const navItems: NavItem[] = [
    { 
      href: "/", 
      icon: Globe, 
      label: "Globe View",
      onClick: () => onTimelineToggle && onTimelineToggle(false) // Disable timeline when clicking Globe
    },
    { 
      href: "/graph", 
      icon: BarChart2, 
      label: "Altitude Graph" 
    },
  ];

  return (
    <nav className={`${className} bg-white/10 backdrop-blur-md rounded-full p-2`}>
      <ul className="flex space-x-2 items-center">
        {navItems.map((item) => (
          <li key={item.href}>
            <Link 
              href={item.href} 
              onClick={item.onClick}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 text-white hover:bg-white/30 transition-transform transform hover:scale-110 active:scale-95"
            >
              <item.icon className="w-6 h-6" />
              <span className="sr-only">{item.label}</span>
            </Link>
          </li>
        ))}
        <li>
          <button
            onClick={() => onTimelineToggle?.()} // Toggle as normal for the History button
            className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 text-white hover:bg-white/30 transition-transform transform hover:scale-110 active:scale-95"
            title="Timeline View"
          >
            <History className="w-6 h-6" />
            <span className="sr-only">Toggle Timeline View</span>
          </button>
        </li>
        <li>
          <button
            onClick={toggleCoolify}
            className={`flex items-center justify-center w-12 h-12 rounded-full ${coolifyEnabled ? 'bg-blue-500/50' : 'bg-white/20'} text-white hover:opacity-80 transition-all transform hover:scale-110 active:scale-95`}
            title="Coolify Mode"
          >
            <Zap className={`w-6 h-6 ${coolifyEnabled ? 'text-blue-200' : 'text-white'}`} />
            <span className="sr-only">Toggle Coolify Mode</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
"use client"

import Link from "next/link";
import { Globe, Info, Zap, History } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useEffect, useState } from "react";

interface NavItem {
  href: string
  icon: React.ElementType
  label: string
  onClick?: () => void
}

export default function Navigation({ 
  className, 
  onTimelineToggle, 
  coolifyEnabled, 
  toggleCoolify 
}: { 
  className?: string, 
  onTimelineToggle?: () => void, 
  coolifyEnabled: boolean, 
  toggleCoolify: () => void 
}) {
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!coolifyEnabled) {
        toggleCoolify();
      }
    }, 10000);
    
    // Cleanup function to clear the timeout if component unmounts
    return () => clearTimeout(timeoutId);
  }, [coolifyEnabled]);

  const navItems: NavItem[] = [
    { 
      href: "/", 
      icon: Globe, 
      label: "Globe View",
      onClick: () => onTimelineToggle?.() // Fixing the timeline toggle function call
    }
  ];

  return (
    <>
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
          <li>
            <button
              onClick={() => setShowInfo(true)}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-white/20 text-white hover:bg-white/30 transition-transform transform hover:scale-110 active:scale-95"
              title="About this project"
            >
              <Info className="w-6 h-6" />
              <span className="sr-only">About this project</span>
            </button>
          </li>
        </ul>
      </nav>

      <Dialog open={showInfo} onOpenChange={setShowInfo}>
        <DialogContent className="max-w-2xl bg-gradient-to-b from-gray-900/95 to-gray-800/95 border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-gray-100">About this Project</DialogTitle>
          </DialogHeader>
          <DialogDescription className="space-y-4 text-gray-300">
            <p>
              I created this website in the last 5 days as a solution to help track and monitor weather balloons effectively.
            </p>
            <p>
              After researching the challenges in the company, I noticed that the altitudes of weather balloons vary significantly, and keeping track of which balloons are in safe or dangerous ranges would be valuable.
            </p>
            <p>
              For elevation data, I integrated with Open Metro API. Being a free service, it has a limit of 10,000 API calls per day. To work within these constraints, I implemented caching for API calls to minimize requests while maintaining data accuracy for our 1,000 weather balloons. I send batch requests to efficiently get elevation data for balloon locations.
            </p>
            <p>
              The 3D visualization was implemented using THREE.js in a Next.js application, allowing for an intuitive representation of balloon positions. I leveraged AI to explore and implement new technologies effectively.
            </p>
            <p>
              A special feature I added is the Coolify mode, which enhances the visual appeal of the 3D representation. Users can toggle this feature based on their preference.
            </p>
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="font-medium text-gray-100">Created by Shlok Sheth</p>
              <p className="text-sm text-gray-400">
                Email: <a href="mailto:shloksheth10@gmail.com" className="text-blue-400 hover:underline hover:text-blue-300">shloksheth10@gmail.com</a>
              </p>
              <p className="text-sm text-gray-400">
                Website: <a href="https://shloksheth.tech" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline hover:text-blue-300">shloksheth.tech</a>
              </p>
            </div>
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
}
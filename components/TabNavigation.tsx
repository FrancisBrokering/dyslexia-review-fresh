"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PiPersonArmsSpread } from "react-icons/pi";
import { HiOutlineLightBulb } from "react-icons/hi";
import { BookOpen, GraduationCap, CalendarDays } from "lucide-react";

export function TabNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  
  // Determine which tab is active based on pathname
  const activeTab = pathname.startsWith('/tools') ? 'tools'
    : pathname.startsWith('/inspiration') ? 'inspiration'
    // : pathname.startsWith('/books') ? 'books'
    : pathname.startsWith('/scholarships') ? 'scholarships'
    : pathname.startsWith('/events') ? 'events'
    : 'tools';
  
  // Show optimistic tab if there's a pending navigation
  const displayedActiveTab = pendingTab || activeTab;
  
  const handleTabClick = (e: React.MouseEvent, tab: string, href: string) => {
    e.preventDefault();
    if (activeTab === tab) return; // Don't navigate if already on this tab
    
    // Immediately show the tab as active (optimistic update)
    setPendingTab(tab);
    
    // Start the navigation in a transition
    startTransition(() => {
      router.push(href);
      // Clear pending state after navigation starts
      setTimeout(() => setPendingTab(null), 100);
    });
  };

  return (
    <nav className="bg-white border-b sticky top-[74px] supports-[padding:max(0px)]:top-[calc(env(safe-area-inset-top)+58px)] z-40" style={{ top: 'max(74px, calc(env(safe-area-inset-top) + 58px))' }}>
      {/* Loading indicator */}
      {isPending && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/10 overflow-hidden">
          <div className="h-full bg-black w-[40%] animate-[shimmer_1s_ease-in-out_infinite]" />
        </div>
      )}
      <div className="flex items-start px-4 pb-4 gap-3">
        {/* Tools Tab */}
        <Link 
          href="/tools" 
          prefetch={true} 
          className="flex flex-col items-center gap-1"
          onClick={(e) => handleTabClick(e, 'tools', '/tools')}
        >
          <div
            className={`h-[48px] w-12 flex items-center justify-center rounded-[16px] transition-all duration-150 active:scale-95 ${
              displayedActiveTab === "tools" ? "bg-black" : "bg-[#F2F2F5]"
            } ${isPending && pendingTab === 'tools' ? 'opacity-80' : ''}`}
          >
            <PiPersonArmsSpread
              className={`h-[26px] w-[26px] transition-colors ${
                displayedActiveTab === "tools" ? "text-white" : "text-black"
              }`}
            />
          </div>
          <span className="text-sm inline-grid">
            <span className="invisible font-semibold col-start-1 row-start-1">Tools</span>
            <span className={`col-start-1 row-start-1 transition-all ${
              displayedActiveTab === "tools" ? "font-semibold" : ""
            }`}>Tools</span>
          </span>
        </Link>

        {/* Inspiration Tab */}
        <Link 
          href="/inspiration" 
          prefetch={true} 
          className="flex flex-col items-center gap-1"
          onClick={(e) => handleTabClick(e, 'inspiration', '/inspiration')}
        >
          <div
            className={`h-12 w-12 flex items-center justify-center rounded-[16px] transition-all duration-150 active:scale-95 ${
              displayedActiveTab === "inspiration" ? "bg-black" : "bg-[#F2F2F5]"
            } ${isPending && pendingTab === 'inspiration' ? 'opacity-80' : ''}`}
          >
            <HiOutlineLightBulb
              className={`h-[26px] w-[26px] transition-colors ${
                displayedActiveTab === "inspiration" ? "text-white" : "text-black"
              }`}
            />
          </div>
          <span className="text-sm inline-grid">
            <span className="invisible font-semibold col-start-1 row-start-1">Inspiration</span>
            <span className={`col-start-1 row-start-1 transition-all ${
              displayedActiveTab === "inspiration" ? "font-semibold" : ""
            }`}>Inspiration</span>
          </span>
        </Link>

        {/* Books Tab */}
        {/* <Link 
          href="/books" 
          prefetch={true} 
          className="flex flex-col items-center gap-1"
          onClick={(e) => handleTabClick(e, 'books', '/books')}
        >
          <div
            className={`h-12 w-12 flex items-center justify-center rounded-[16px] transition-all duration-150 active:scale-95 ${
              displayedActiveTab === "books" ? "bg-black" : "bg-[#F2F2F5]"
            } ${isPending && pendingTab === 'books' ? 'opacity-80' : ''}`}
          >
            <BookOpen
              className={`h-[26px] w-[26px] transition-colors ${
                displayedActiveTab === "books" ? "text-white" : "text-black"
              }`}
            />
          </div>
          <span className="text-sm inline-grid">
            <span className="invisible font-semibold col-start-1 row-start-1">Books</span>
            <span className={`col-start-1 row-start-1 transition-all ${
              displayedActiveTab === "books" ? "font-semibold" : ""
            }`}>Books</span>
          </span>
        </Link> */}


        {/* Events Tab */}
        <Link 
          href="/events" 
          prefetch={true} 
          className="flex flex-col items-center gap-1"
          onClick={(e) => handleTabClick(e, 'events', '/events')}
        >
          <div
            className={`h-12 w-12 flex items-center justify-center rounded-[16px] transition-all duration-150 active:scale-95 ${
              displayedActiveTab === "events" ? "bg-black" : "bg-[#F2F2F5]"
            } ${isPending && pendingTab === 'events' ? 'opacity-80' : ''}`}
          >
            <CalendarDays
              className={`h-[26px] w-[26px] transition-colors ${
                displayedActiveTab === "events" ? "text-white" : "text-black"
              }`}
            />
          </div>
          <span className="text-sm inline-grid">
            <span className="invisible font-semibold col-start-1 row-start-1">Events</span>
            <span className={`col-start-1 row-start-1 transition-all ${
              displayedActiveTab === "events" ? "font-semibold" : ""
            }`}>Events</span>
          </span>
        </Link>

        {/* Scholarships Tab */}
        <Link 
          href="/scholarships" 
          prefetch={true} 
          className="flex flex-col items-center gap-1"
          onClick={(e) => handleTabClick(e, 'scholarships', '/scholarships')}
        >
          <div
            className={`h-12 w-12 flex items-center justify-center rounded-[16px] transition-all duration-150 active:scale-95 ${
              displayedActiveTab === "scholarships" ? "bg-black" : "bg-[#F2F2F5]"
            } ${isPending && pendingTab === 'scholarships' ? 'opacity-80' : ''}`}
          >
            <GraduationCap
              className={`h-[26px] w-[26px] transition-colors ${
                displayedActiveTab === "scholarships" ? "text-white" : "text-black"
              }`}
            />
          </div>
          <span className="text-sm inline-grid">
            <span className="invisible font-semibold col-start-1 row-start-1">Scholarships</span>
            <span className={`col-start-1 row-start-1 transition-all ${
              displayedActiveTab === "scholarships" ? "font-semibold" : ""
            }`}>Scholarships</span>
          </span>
        </Link>
      </div>
    </nav>
  );
}


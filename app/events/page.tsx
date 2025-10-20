"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { TabNavigation } from "@/components/TabNavigation";
import { EventSection } from "@/components/EventSection";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getEvents } from "@/lib/firestore-helpers";
import { Event as FirestoreEvent } from "@/lib/types";

interface Event {
  id: string;
  title: string;
  logo: string;
  date: string;
  location: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
}

export default function EventsPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load events from Firestore on mount
  useEffect(() => {
    const loadEvents = async () => {
      try {
        setIsLoadingEvents(true);
        
        const allEvents = await getEvents();
        
        // Convert Firestore events to legacy format for compatibility
        const convertToLegacyFormat = (firestoreEvents: FirestoreEvent[]): Event[] => {
          return firestoreEvents.map(event => ({
            id: event.id,
            title: event.title,
            logo: event.logo,
            date: event.date,
            location: event.location,
            likes: event.likes,
            comments: event.comments,
            isBookmarked: event.featured
          }));
        };
        
        setEvents(convertToLegacyFormat(allEvents));
      } catch (error) {
        console.error('Error loading events:', error);
        setEvents([]);
      } finally {
        setIsLoadingEvents(false);
      }
    };
    
    loadEvents();
  }, []);

  const handleEventClick = (event: Event) => {
    router.push(`/events/${event.id}`);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      <Navbar 
        title="Events" 
        showOnLanding={true} 
      />

      <TabNavigation />

      {/* Body Content */}
      <main className="p-4 pt-6">
        {isLoadingEvents ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-xl p-5 border border-gray-100">
                <div className="flex gap-3 mb-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/3 animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EventSection 
            events={events}
            onEventClick={handleEventClick}
            currentUser={currentUser}
            onSignInRequired={signInWithGoogle}
          />
        )}
      </main>
    </div>
  );
}


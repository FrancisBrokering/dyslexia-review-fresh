"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Calendar, MapPin } from "lucide-react";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getEventById } from "@/lib/firestore-helpers";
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

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load event from Firestore
  useEffect(() => {
    if (!params.id) return;
    
    const loadEvent = async () => {
      try {
        setIsLoading(true);
        
        const firestoreEvent = await getEventById(params.id as string);
        
        if (firestoreEvent) {
          // Convert to legacy format
          const convertedEvent: Event = {
            id: firestoreEvent.id,
            title: firestoreEvent.title,
            logo: firestoreEvent.logo,
            date: firestoreEvent.date,
            location: firestoreEvent.location,
            likes: firestoreEvent.likes,
            comments: firestoreEvent.comments,
            isBookmarked: firestoreEvent.featured
          };
          setEvent(convertedEvent);
        } else {
          // Event not found, redirect back
          router.push('/events');
        }
      } catch (error) {
        console.error('Error loading event:', error);
        router.push('/events');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadEvent();
  }, [params.id, router]);

  const handleBack = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Event not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      <Navbar 
        title="Event Details" 
        showOnLanding={true} 
      />
      
      <div className="bg-white pt-4 sticky top-[74px] supports-[padding:max(0px)]:top-[calc(env(safe-area-inset-top)+58px)] z-40 border-b">
        <div className="flex items-center px-4 pb-3">
          <button 
            onClick={handleBack} 
            className="text-gray-600 hover:text-gray-900 text-sm font-medium"
          >
            ← Back
          </button>
        </div>
      </div>

      <div className="p-4 pt-6">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-start gap-3 mb-4">
            <div className="flex-shrink-0 w-16 h-16 rounded-lg flex items-center justify-center overflow-hidden bg-gray-100">
              <img 
                src={event.logo} 
                alt={event.title} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23E5E7EB"><rect width="24" height="24" fill="%23E5E7EB"/><text x="12" y="16" text-anchor="middle" fill="%234B5563" font-size="12" font-family="Arial">E</text></svg>';
                }}
              />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{event.title}</h2>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gray-500" />
              <span className="text-gray-700">{event.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-gray-500" />
              <span className="text-gray-700">{event.location}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


"use client";

import { Calendar, MapPin, Heart, MessageCircle, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { User } from "firebase/auth";
import { useUserInteractions } from "@/lib/hooks/useUserInteractions";

interface EventCardProps {
  id: string;
  title: string;
  logo: string;
  date: string;
  location: string;
  likes: number;
  comments: number;
}

interface EventSectionProps {
  events: EventCardProps[];
  onEventClick?: (event: EventCardProps) => void;
  currentUser?: User | null;
  onSignInRequired?: () => void;
}

export function EventSection({ events, onEventClick, currentUser, onSignInRequired }: EventSectionProps) {
  const { interactions, toggleLike, toggleBookmark } = useUserInteractions(
    currentUser || null, 
    'event', 
    events.map(event => event.id)
  );

  const handleEventClick = (event: EventCardProps) => {
    if (onEventClick) {
      onEventClick(event);
    }
  };

  const handleLikeClick = async (e: React.MouseEvent, eventId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await toggleLike(eventId);
  };

  const handleBookmarkClick = async (e: React.MouseEvent, eventId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await toggleBookmark(eventId);
  };

  return (
    <div className="mb-6">
      {/* Section Header */}
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Upcoming Annual Conference
      </h2>

      {/* Event Cards */}
      <div className="space-y-4">
        {events.map((event) => (
          <div
            key={event.id}
            className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleEventClick(event)}
          >
            {/* Event Header - Logo and Title */}
            <div className="flex items-start gap-3 mb-3">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden bg-gray-100">
                <img
                  src={event.logo}
                  alt={`${event.title} logo`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to a default icon if image fails to load
                    e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234F46E5"><rect width="24" height="24" fill="%23E5E7EB"/><text x="12" y="16" text-anchor="middle" fill="%234B5563" font-size="12" font-family="Arial">E</text></svg>';
                  }}
                />
              </div>
              <h3 className="flex-1 text-base font-semibold text-gray-900 leading-snug">
                {event.title}
              </h3>
            </div>

            {/* Date Info */}
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
              <span className="text-sm text-gray-700">{event.date}</span>
            </div>

            {/* Location Info */}
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="h-4 w-4 text-gray-500 flex-shrink-0" />
              <span className="text-sm text-gray-700">{event.location}</span>
            </div>

            {/* Interaction Buttons - Likes, Comments, Bookmark */}
            <div className="flex gap-2">
              {/* Like Button */}
              <Button
                variant="ghost"
                size="sm"
                className={`flex-1 h-9 gap-2 text-gray-600 hover:text-gray-800 ${interactions.processingLikes.has(event.id) ? "opacity-50" : ""}`}
                onClick={(e) => handleLikeClick(e, event.id)}
                disabled={interactions.processingLikes.has(event.id)}
              >
                <Heart className={`h-4 w-4 ${
                  interactions.likes.has(event.id) 
                    ? "fill-red-500 text-red-500" 
                    : "text-gray-600"
                }`} />
                <span className="text-sm">{event.likes + (interactions.likes.has(event.id) ? 1 : 0)}</span>
              </Button>

              {/* Comment Button */}
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 h-9 gap-2 text-gray-600 hover:text-gray-800"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEventClick(event);
                }}
              >
                <MessageCircle className="h-4 w-4 text-gray-600" />
                <span className="text-sm">{event.comments}</span>
              </Button>

              {/* Bookmark Button */}
              <Button
                variant="ghost"
                size="sm"
                className={`flex-1 h-9 gap-2 text-gray-600 hover:text-gray-800 ${interactions.processingBookmarks.has(event.id) ? "opacity-50" : ""}`}
                onClick={(e) => handleBookmarkClick(e, event.id)}
                disabled={interactions.processingBookmarks.has(event.id)}
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    interactions.bookmarks.has(event.id) 
                      ? "fill-yellow-500 text-yellow-500" 
                      : "text-gray-600"
                  }`}
                />
                <span className="text-sm">Save</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


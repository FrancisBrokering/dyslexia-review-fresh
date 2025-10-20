"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, Bookmark, Heart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { User } from "firebase/auth";
import { getUserBookmarks } from "@/lib/firestore-helpers";
import { getToolById, getQuoteById, getFunFactById, getBookById, getEventById } from "@/lib/firestore-helpers";
import { UserBookmark } from "@/lib/types";

interface UserBookmarksViewProps {
  onBack: () => void;
  currentUser: User;
  onItemClick: (item: any, type: string) => void;
}

interface BookmarkedItem {
  id: string;
  title: string;
  icon?: string;
  name?: string; // For quotes
  author?: string; // For books
  content?: string; // For fun facts
  logo?: string; // For events
  date?: string; // For events
  location?: string; // For events
  likes: number;
  comments: number;
  type: string;
  bookmarkedAt: Date;
}

export function UserBookmarksView({ onBack, currentUser, onItemClick }: UserBookmarksViewProps) {
  const [bookmarkedItems, setBookmarkedItems] = useState<BookmarkedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadBookmarkedItems = async () => {
      try {
        setIsLoading(true);
        const bookmarks = await getUserBookmarks(currentUser.uid);
        
        // Fetch the actual items
        const items = await Promise.all(
          bookmarks.map(async (bookmark: UserBookmark) => {
            let item = null;
            switch (bookmark.itemType) {
              case 'tool':
                item = await getToolById(bookmark.itemId);
                break;
              case 'quote':
                item = await getQuoteById(bookmark.itemId);
                break;
              case 'funFact':
                item = await getFunFactById(bookmark.itemId);
                break;
              case 'book':
                item = await getBookById(bookmark.itemId);
                break;
              case 'event':
                item = await getEventById(bookmark.itemId);
                break;
            }
            
            if (item) {
              return {
                ...item,
                type: bookmark.itemType,
                bookmarkedAt: bookmark.createdAt.toDate()
              };
            }
            return null;
          })
        );

        setBookmarkedItems(items.filter(Boolean) as BookmarkedItem[]);
      } catch (error) {
        console.error('Error loading bookmarked items:', error);
        setBookmarkedItems([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadBookmarkedItems();
  }, [currentUser.uid]);

  const getItemDisplayInfo = (item: BookmarkedItem) => {
    switch (item.type) {
      case 'tool':
        return {
          title: item.title,
          subtitle: `${item.likes} likes • ${item.comments} comments`,
          icon: item.icon
        };
      case 'quote':
        return {
          title: item.name || 'Quote',
          subtitle: `${item.likes} likes • ${item.comments} comments`,
          icon: '/dyslexicPersona/albertEinstein.png' // Default or use item.imageUrl
        };
      case 'book':
        return {
          title: item.title,
          subtitle: `by ${item.author} • ${item.likes} likes`,
          icon: item.icon || '/default-book.svg'
        };
      case 'funFact':
        return {
          title: 'Fun Fact',
          subtitle: item.content?.substring(0, 60) + '...',
          icon: '/default-fact.svg'
        };
      case 'event':
        return {
          title: item.title,
          subtitle: `${item.date} • ${item.location}`,
          icon: item.logo || '/default.svg'
        };
      default:
        return {
          title: 'Unknown Item',
          subtitle: '',
          icon: '/default.svg'
        };
    }
  };

  return (
    <div className="h-full bg-[#F3F4F7] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b flex-shrink-0">
        <div className="flex items-center gap-3 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={onBack}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div className="flex items-center gap-2">
            <Bookmark className="h-6 w-6 text-yellow-500" />
            <h1 className="text-[22px] font-semibold text-gray-900">Saved</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white rounded-xl p-4 border border-gray-100">
                <div className="flex gap-3 items-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : bookmarkedItems.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              <Bookmark className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No saved items yet</h3>
              <p className="text-gray-600 max-w-sm">
                Bookmark tools, quotes, books, and events you want to revisit later. They'll appear here.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {bookmarkedItems.map((item) => {
              const displayInfo = getItemDisplayInfo(item);
              return (
                <div
                  key={`${item.type}-${item.id}-${item.bookmarkedAt.getTime()}`}
                  className="bg-white rounded-xl p-4 border border-gray-100 cursor-pointer hover:shadow-sm transition-shadow"
                  onClick={() => onItemClick(item, item.type)}
                >
                  <div className="flex gap-3 items-center">
                    {/* Item Icon */}
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden bg-gray-100">
                      {displayInfo.icon ? (
                        <img 
                          src={displayInfo.icon} 
                          alt={displayInfo.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234F46E5"><rect width="24" height="24" fill="%234F46E5"/><path d="M12 7v10M7 12h10" stroke="white" stroke-width="2"/></svg>';
                          }}
                        />
                      ) : (
                        <Bookmark className="h-6 w-6 text-gray-400" />
                      )}
                    </div>

                    {/* Item Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-medium text-gray-900 truncate">
                        {displayInfo.title}
                      </h3>
                      <p className="text-sm text-gray-600 truncate">
                        {displayInfo.subtitle}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Saved {item.bookmarkedAt.toLocaleDateString()}
                      </p>
                    </div>

                    {/* Item Type Badge */}
                    <div className="flex-shrink-0">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        item.type === 'tool' ? 'bg-blue-100 text-blue-700' :
                        item.type === 'quote' ? 'bg-purple-100 text-purple-700' :
                        item.type === 'book' ? 'bg-green-100 text-green-700' :
                        item.type === 'event' ? 'bg-indigo-100 text-indigo-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {item.type === 'funFact' ? 'Fun Fact' : item.type === 'event' ? 'Event' : item.type}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

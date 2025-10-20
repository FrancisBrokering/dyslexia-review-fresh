"use client";

import { ChevronRight, Heart, MessageCircle, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { User } from "firebase/auth";
import { useUserInteractions } from "@/lib/hooks/useUserInteractions";

interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  coverColor?: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
}

interface BookSectionProps {
  title: string;
  books: Book[];
  onViewAll: () => void;
  onBookClick: (book: Book) => void;
  currentUser?: User | null;
  onSignInRequired?: () => void;
}

export function BookSection({ title, books, onViewAll, onBookClick, currentUser, onSignInRequired }: BookSectionProps) {
  const { interactions, toggleLike, toggleBookmark } = useUserInteractions(
    currentUser || null, 
    'book', 
    books.map(book => book.id)
  );

  const handleLikeClick = async (e: React.MouseEvent, bookId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await toggleLike(bookId);
  };

  const handleBookmarkClick = async (e: React.MouseEvent, bookId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await toggleBookmark(bookId);
  };
  return (
    <div className="mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        <Button
          variant="ghost"
          className="flex items-center gap-1 text-gray-600 hover:text-gray-900 !pr-0"
          onClick={onViewAll}
        >
          <span className="text-sm">{books.length}</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Book Covers - Horizontal Scroll */}
      <div className="-mx-4 overflow-x-auto scrollbar-hide">
        <div className="flex gap-4 pb-2 px-4">
          {books.map((book) => (
            <div
              key={book.id}
              className="flex-shrink-0 cursor-pointer"
              onClick={() => onBookClick(book)}
            >
              {/* Book Cover */}
              <div 
                className="relative w-[96px] h-[144px] rounded-lg shadow-md mb-2 transition-transform hover:scale-105 overflow-hidden flex flex-col items-center justify-center p-3"
                style={{ background: book.coverColor || '#667eea' }}
              >
                {/* Fallback text - always present behind image */}
                <div className="text-white text-center absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                  <p className="text-[10px] font-bold leading-tight mb-1 line-clamp-3 px-2">
                    {book.title}
                  </p>
                  <p className="text-[8px] opacity-80 leading-tight line-clamp-2 px-2">
                    {book.author}
                  </p>
                </div>
                <img 
                  src={book.coverImage} 
                  alt={`${book.title} cover`}
                  className="absolute inset-0 w-full h-full object-cover z-20 bg-transparent"
                  onError={(e) => {
                    // Hide image on error to show gradient background with text
                    e.currentTarget.style.opacity = '0';
                  }}
                />
              </div>

              {/* Book Title Below Cover */}
              <p className="text-xs font-medium text-gray-900 w-[96px] line-clamp-2 mb-1">
                {book.title}
              </p>

              {/* Interaction Stats */}
              <div className="flex items-center gap-1 text-gray-500">
                <button 
                  className={`flex items-center gap-1 hover:opacity-80 transition-opacity ${
                    interactions.processingLikes.has(book.id) ? "opacity-50" : ""
                  }`}
                  onClick={(e) => handleLikeClick(e, book.id)}
                  disabled={interactions.processingLikes.has(book.id)}
                >
                  <Heart className={`h-3 w-3 ${
                    interactions.likes.has(book.id) 
                      ? "fill-red-500 text-red-500" 
                      : ""
                  }`} />
                  <span className="text-[10px]">{book.likes + (interactions.likes.has(book.id) ? 1 : 0)}</span>
                </button>
                <div className="flex items-center gap-1">
                  <MessageCircle className="h-3 w-3" />
                  <span className="text-[10px]">{book.comments}</span>
                </div>
                <button 
                  className={`flex items-center hover:opacity-80 transition-opacity ${
                    interactions.processingBookmarks.has(book.id) ? "opacity-50" : ""
                  }`}
                  onClick={(e) => handleBookmarkClick(e, book.id)}
                  disabled={interactions.processingBookmarks.has(book.id)}
                >
                  <Bookmark className={`h-3 w-3 ${
                    interactions.bookmarks.has(book.id) 
                      ? "fill-yellow-500 text-yellow-500" 
                      : ""
                  }`} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}



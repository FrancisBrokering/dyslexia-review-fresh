"use client";

import { ChevronLeft, Heart, MessageCircle, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";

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

interface BookListViewProps {
  title: string;
  books: Book[];
  onBack: () => void;
  onBookClick: (book: Book) => void;
}

export function BookListView({ title, books, onBack, onBookClick }: BookListViewProps) {
  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="flex items-center gap-3 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full h-10 w-10"
            onClick={onBack}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-[22px] font-semibold text-gray-900">{title}</h1>
        </div>
      </div>

      {/* Book Grid */}
      <div className="p-4">
        <div className="grid grid-cols-3 gap-4">
          {books.map((book) => (
            <div
              key={book.id}
              className="cursor-pointer"
              onClick={() => onBookClick(book)}
            >
              {/* Book Cover */}
              <div 
                className="relative w-full aspect-[2/3] rounded-lg shadow-md mb-2 transition-transform hover:scale-105 overflow-hidden flex flex-col items-center justify-center p-3"
                style={{ background: book.coverColor || '#667eea' }}
              >
                {/* Fallback text - always present behind image */}
                <div className="text-white text-center absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                  <p className="text-[10px] font-bold leading-tight mb-1 line-clamp-4 px-2">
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
              <p className="text-xs font-medium text-gray-900 line-clamp-2 mb-1">
                {book.title}
              </p>

              {/* Interaction Stats */}
              <div className="flex items-center gap-2 text-gray-500">
                <div className="flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  <span className="text-[10px]">{book.likes}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageCircle className="h-3 w-3" />
                  <span className="text-[10px]">{book.comments}</span>
                </div>
                {book.isBookmarked && (
                  <Bookmark className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}



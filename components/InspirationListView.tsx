"use client";

import { ChevronLeft, Heart, MessageCircle, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Quote {
  id: string;
  name: string;
  quote: string;
  imageUrl: string;
  source?: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
}

interface FunFact {
  id: string;
  content: string;
  source: string;
  sourceUrl?: string;
  imageUrl?: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
}

interface InspirationListViewProps {
  title: string;
  items: Quote[] | FunFact[];
  type: "quotes" | "facts";
  onBack: () => void;
  onItemClick: (item: Quote | FunFact) => void;
}

export function InspirationListView({ title, items, type, onBack, onItemClick }: InspirationListViewProps) {
  const isQuote = (item: Quote | FunFact): item is Quote => {
    return type === "quotes";
  };

  // Helper function to extract domain from URL
  const extractDomain = (url: string): string => {
    try {
      // Remove protocol (http://, https://)
      let domain = url.replace(/^https?:\/\//, '');
      // Remove www.
      domain = domain.replace(/^www\./, '');
      // Remove path and query string
      domain = domain.split('/')[0];
      // Remove common TLDs (.com, .org, .net, etc.)
      domain = domain.replace(/\.(com|org|net|edu|gov|io|co|uk|us|ca|au|de|fr|jp|cn|in|br|ru|kr|nl|se|no|dk|fi|pl|it|es|ch|at|be|cz|gr|pt|nz|za|ie|sg|hk|tw|th|vn|ph|my|id|tr|mx|ar|cl|pe|co\.uk|co\.za|com\.au|com\.br|co\.in|co\.jp|co\.kr|co\.nz|com\.mx|com\.ar|com\.tr)$/i, '');
      return domain;
    } catch (error) {
      return url;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="flex items-center gap-3 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={onBack}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-[22px] font-semibold text-gray-900">{title}</h1>
        </div>
      </div>

      {/* Content List */}
      <div className="p-4">
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => onItemClick(item)}
            >
              {isQuote(item) ? (
                // Quote Card
                <>
                  {/* Name */}
                  <h3 className="text-base font-semibold text-gray-900 mb-2">
                    {item.name}
                  </h3>

                  {/* Quote */}
                  <p className="text-sm text-gray-700 mb-2">
                    "{item.quote}"
                  </p>

                  {/* Source */}
                  {item.source && (
                    <p className="text-xs text-gray-500 mb-4">
                      Source: <span className="underline">{item.source.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].replace(/\.(com|org|net|edu|gov|io|co|uk|us|ca|au|de|fr|jp|cn|in|br|ru|kr|nl|se|no|dk|fi|pl|it|es|ch|at|be|cz|gr|pt|nz|za|ie|sg|hk|tw|th|vn|ph|my|id|tr|mx|ar|cl|pe|co\.uk|co\.za|com\.au|com\.br|co\.in|co\.jp|co\.kr|co\.nz|com\.mx|com\.ar|com\.tr)$/i, '')}</span>
                    </p>
                  )}
                </>
              ) : (
                // Fun Fact Card
                <>
                  {/* HStack: Image + Content */}
                  <div className="flex gap-3 mb-4">
                    {/* Image */}
                    {item.imageUrl && (
                      <div className="flex-shrink-0">
                        <img
                          src={item.imageUrl}
                          alt="Fun Fact"
                          width={80}
                          height={80}
                          className="rounded-lg object-cover"
                        />
                      </div>
                    )}
                    
                    {/* VStack: Content + Source */}
                    <div className="flex-1 flex flex-col justify-center gap-2">
                      {/* Fun Fact Content */}
                      <p className="text-sm text-gray-800 font-medium leading-snug">
                        {item.content}
                      </p>

                      {/* Source URL - domain only as clickable link */}
                      {item.sourceUrl && (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-gray-500 underline hover:text-gray-700"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {extractDomain(item.sourceUrl)}
                        </a>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                {/* Like Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 gap-1 text-gray-600 hover:text-red-500 hover:bg-red-50"
                >
                  <Heart className="h-4 w-4" />
                  <span className="text-xs">{item.likes}</span>
                </Button>

                {/* Comment Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 gap-1 text-gray-600 hover:text-blue-500 hover:bg-blue-50"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="text-xs">{item.comments}</span>
                </Button>

                {/* Bookmark Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-gray-600 hover:text-yellow-500 hover:bg-yellow-50"
                >
                  <Bookmark
                    className={`h-4 w-4 ${
                      item.isBookmarked ? "fill-yellow-500 text-yellow-500" : ""
                    }`}
                  />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


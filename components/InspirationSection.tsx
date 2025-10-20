"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronRight, Heart, MessageCircle, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { User } from "firebase/auth";
import { useUserInteractions } from "@/lib/hooks/useUserInteractions";

interface Quote {
  id: string;
  name: string;
  quote: string;
  imageUrl: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
  source?: string;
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

interface InspirationSectionProps {
  quotes: Quote[];
  funFacts: FunFact[];
  onViewAllQuotes: () => void;
  onViewAllFacts: () => void;
  onQuoteClick: (quote: Quote) => void;
  onFactClick: (fact: FunFact) => void;
  currentUser?: User | null;
  onSignInRequired?: () => void;
}

export function InspirationSection({ quotes, funFacts, onViewAllQuotes, onViewAllFacts, onQuoteClick, onFactClick, currentUser, onSignInRequired }: InspirationSectionProps) {
  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(quotes[0]?.id || "");
  const [currentFactIndex, setCurrentFactIndex] = useState<number>(0);
  const [showTriangle, setShowTriangle] = useState<boolean>(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const selectedQuote = quotes.find(q => q.id === selectedQuoteId);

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

  // Hooks for quotes and funFacts
  const quoteInteractions = useUserInteractions(
    currentUser || null, 
    'quote', 
    quotes.map(q => q.id)
  );

  const factInteractions = useUserInteractions(
    currentUser || null, 
    'funFact', 
    funFacts.map(f => f.id)
  );

  const handleQuoteLike = async (e: React.MouseEvent, quoteId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await quoteInteractions.toggleLike(quoteId);
  };

  const handleQuoteBookmark = async (e: React.MouseEvent, quoteId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await quoteInteractions.toggleBookmark(quoteId);
  };

  const handleFactLike = async (e: React.MouseEvent, factId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await factInteractions.toggleLike(factId);
  };

  const handleFactBookmark = async (e: React.MouseEvent, factId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await factInteractions.toggleBookmark(factId);
  };

  const handleNextFact = () => {
    setCurrentFactIndex((prev) => (prev + 1) % funFacts.length);
  };

  // Update selectedQuoteId when quotes load
  useEffect(() => {
    if (quotes.length > 0 && !selectedQuoteId) {
      setSelectedQuoteId(quotes[0].id);
    }
  }, [quotes]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const checkTriangleVisibility = () => {
      const selectedButton = container.querySelector(`[data-quote-id="${selectedQuoteId}"]`);
      if (!selectedButton) return;

      const containerRect = container.getBoundingClientRect();
      const buttonRect = selectedButton.getBoundingClientRect();

      // Hide triangle if the button is going out of bounds on either side
      const goingOutRight = buttonRect.right >= containerRect.right - 10;
      const goingOutLeft = buttonRect.left <= containerRect.left + 10;

      if (goingOutRight || goingOutLeft) {
        setShowTriangle(false);
      } else {
        setShowTriangle(true);
      }
    };

    checkTriangleVisibility();
    container.addEventListener('scroll', checkTriangleVisibility);
    return () => container.removeEventListener('scroll', checkTriangleVisibility);
  }, [selectedQuoteId]);

  return (
    <div>
      {/* Inspirational Quotes Section */}
      <div className="mb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Inspirational Quotes</h2>
          <Button
            variant="ghost"
            className="flex items-center gap-1 text-gray-600 hover:text-gray-900 !pr-0"
            onClick={onViewAllQuotes}
          >
            <span className="text-sm">{quotes.length}</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Famous Dyslexics - Horizontal Scroll */}
        {quotes.length > 0 && (
          <div className="-mx-4 mb-2">
            <div ref={scrollContainerRef} className="flex gap-3 overflow-x-auto scrollbar-hide py-2 px-4 pb-6">
              {quotes.map((quote) => (
              <div key={quote.id} className="relative flex-shrink-0" data-quote-id={quote.id}>
                <button
                  onClick={() => setSelectedQuoteId(quote.id)}
                  className="w-[60px] h-[60px] cursor-pointer transition-all p-[3px] rounded-[14px]"
                  style={{
                    backgroundColor: selectedQuoteId === quote.id ? 'black' : 'transparent'
                  }}
                >
                  <div 
                    className="w-full h-full rounded-[12px] p-[2px] transition-all"
                    style={{
                      backgroundColor: selectedQuoteId === quote.id ? 'white' : 'transparent'
                    }}
                  >
                    <div className="w-[50px] h-[50px] rounded-[12px] overflow-hidden">
                      {quote.imageUrl.startsWith('/dyslexicPersona/') ? (
                        <img
                          src={quote.imageUrl}
                          alt={quote.name}
                          width={50}
                          height={50}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 rounded-[12px] flex items-center justify-center text-white text-xl font-bold">
                          {quote.name.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
                
                {/* Speech Bubble Triangle - Attached to each image */}
                {selectedQuoteId === quote.id && showTriangle && (
                  <div className="absolute top-[66px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[16px] border-b-white"></div>
                )}
              </div>
            ))}
            </div>
          </div>
        )}

        {/* Quote Card - Only for Selected Person */}
        {selectedQuote && (
          <div 
            className="-mt-[16px] bg-white rounded-xl p-4 border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onQuoteClick(selectedQuote)}
          >
              {/* Name */}
              <h3 className="text-base font-semibold text-gray-900 mb-2">
                {selectedQuote.name}
              </h3>

              {/* Quote */}
              <p className="text-sm text-gray-700 mb-2">
                "{selectedQuote.quote}"
              </p>

              {/* Source */}
              {selectedQuote.source && (
                <p className="text-xs text-gray-500 mb-4">
                  Source: <span className="underline">{extractDomain(selectedQuote.source)}</span>
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                {/* Like Button */}
                <button
                  className={`flex items-center gap-1 px-2 h-8 hover:opacity-80 transition-opacity ${
                    quoteInteractions.interactions.processingLikes.has(selectedQuote.id) ? "opacity-50" : ""
                  }`}
                  onClick={(e) => handleQuoteLike(e, selectedQuote.id)}
                  disabled={quoteInteractions.interactions.processingLikes.has(selectedQuote.id)}
                >
                  <Heart className={`h-4 w-4 ${
                    quoteInteractions.interactions.likes.has(selectedQuote.id) 
                      ? "fill-red-500 text-red-500" 
                      : "text-gray-600"
                  }`} />
                  <span className="text-xs text-gray-600">
                    {selectedQuote.likes + (quoteInteractions.interactions.likes.has(selectedQuote.id) ? 1 : 0)}
                  </span>
                </button>

                {/* Comment Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 gap-1 text-gray-600"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuoteClick(selectedQuote);
                  }}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="text-xs">{selectedQuote.comments}</span>
                </Button>

                {/* Bookmark Button */}
                <button
                  className={`flex items-center px-2 h-8 hover:opacity-80 transition-opacity ${
                    quoteInteractions.interactions.processingBookmarks.has(selectedQuote.id) ? "opacity-50" : ""
                  }`}
                  onClick={(e) => handleQuoteBookmark(e, selectedQuote.id)}
                  disabled={quoteInteractions.interactions.processingBookmarks.has(selectedQuote.id)}
                >
                  <Bookmark
                    className={`h-4 w-4 ${
                      quoteInteractions.interactions.bookmarks.has(selectedQuote.id) 
                        ? "fill-yellow-500 text-yellow-500" 
                        : "text-gray-600"
                    }`}
                  />
                </button>
              </div>
            </div>
        )}
      </div>

      {/* Fun Facts Section */}
      <div className="mb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Fun Facts</h2>
          <Button
            variant="ghost"
            className="flex items-center gap-1 text-gray-600 hover:text-gray-900 !pr-0"
            onClick={onViewAllFacts}
          >
            <span className="text-sm">{funFacts.length}</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Fun Fact Card - Single with Animation */}
        {funFacts.length > 0 && funFacts[currentFactIndex] && (
          <div className="relative overflow-hidden">
            <div
              key={currentFactIndex}
              className="bg-white rounded-xl p-4 border border-gray-100 animate-in fade-in slide-in-from-right-5 duration-300 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => onFactClick(funFacts[currentFactIndex])}
            >
              {/* HStack: Image + Content */}
              <div className="flex gap-3 mb-4">
                {/* Image */}
                {funFacts[currentFactIndex].imageUrl && (
                  <div className="flex-shrink-0">
                    <img
                      src={funFacts[currentFactIndex].imageUrl!}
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
                    {funFacts[currentFactIndex].content}
                  </p>

                  {/* Source URL - domain only as clickable link */}
                  {funFacts[currentFactIndex].sourceUrl && (
                    <a
                      href={funFacts[currentFactIndex].sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gray-500 underline hover:text-gray-700"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {extractDomain(funFacts[currentFactIndex].sourceUrl)}
                    </a>
                  )}
                </div>
              </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {/* Like Button */}
              <button
                className={`flex items-center gap-1 px-2 h-8 hover:opacity-80 transition-opacity ${
                  factInteractions.interactions.processingLikes.has(funFacts[currentFactIndex].id) ? "opacity-50" : ""
                }`}
                onClick={(e) => handleFactLike(e, funFacts[currentFactIndex].id)}
                disabled={factInteractions.interactions.processingLikes.has(funFacts[currentFactIndex].id)}
              >
                <Heart className={`h-4 w-4 ${
                  factInteractions.interactions.likes.has(funFacts[currentFactIndex].id) 
                    ? "fill-red-500 text-red-500" 
                    : "text-gray-600"
                }`} />
                <span className="text-xs text-gray-600">
                  {funFacts[currentFactIndex].likes + (factInteractions.interactions.likes.has(funFacts[currentFactIndex].id) ? 1 : 0)}
                </span>
              </button>

              {/* Comment Button */}
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 gap-1 text-gray-600"
                onClick={(e) => {
                  e.stopPropagation();
                  onFactClick(funFacts[currentFactIndex]);
                }}
              >
                <MessageCircle className="h-4 w-4" />
                <span className="text-xs">{funFacts[currentFactIndex].comments}</span>
              </Button>

              {/* Bookmark Button */}
              <button
                className={`flex items-center px-2 h-8 hover:opacity-80 transition-opacity ${
                  factInteractions.interactions.processingBookmarks.has(funFacts[currentFactIndex].id) ? "opacity-50" : ""
                }`}
                onClick={(e) => handleFactBookmark(e, funFacts[currentFactIndex].id)}
                disabled={factInteractions.interactions.processingBookmarks.has(funFacts[currentFactIndex].id)}
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    factInteractions.interactions.bookmarks.has(funFacts[currentFactIndex].id) 
                      ? "fill-yellow-500 text-yellow-500" 
                      : "text-gray-600"
                  }`}
                />
              </button>
            </div>
          </div>

            {/* Next Fact Button - Outside card, bottom left */}
            <Button
              onClick={handleNextFact}
              className="mt-3 bg-gray-900 hover:bg-gray-800 text-white rounded-full h-10 px-6 flex items-center gap-2"
            >
              <span className="text-sm font-medium">Next Fact</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}


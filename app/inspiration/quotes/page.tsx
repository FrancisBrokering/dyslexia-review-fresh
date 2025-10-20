"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { InspirationListView } from "@/components/InspirationListView";
import { getQuotes } from "@/lib/firestore-helpers";
import { Quote as FirestoreQuote } from "@/lib/types";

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

export default function QuotesListPage() {
  const router = useRouter();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadQuotes = async () => {
      try {
        const quotesData = await getQuotes();
        const convertedQuotes: Quote[] = quotesData.map((quote: FirestoreQuote) => ({
          id: quote.id,
          name: quote.name,
          quote: quote.quote,
          imageUrl: quote.imageUrl,
          source: quote.source,
          likes: quote.likes,
          comments: quote.comments,
          isBookmarked: quote.featured
        }));
        setQuotes(convertedQuotes);
      } catch (error) {
        console.error('Error loading quotes:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadQuotes();
  }, []);

  const handleBack = () => {
    router.push("/inspiration");
  };

  const handleItemClick = (item: Quote | FunFact) => {
    router.push(`/inspiration/quotes/${item.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <InspirationListView
      title="Quotes"
      items={quotes}
      type="quotes"
      onBack={handleBack}
      onItemClick={handleItemClick}
    />
  );
}


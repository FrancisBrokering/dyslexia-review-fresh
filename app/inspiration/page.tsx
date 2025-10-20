"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { TabNavigation } from "@/components/TabNavigation";
import { InspirationSection } from "@/components/InspirationSection";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getQuotes, getFunFacts } from "@/lib/firestore-helpers";
import { Quote as FirestoreQuote, FunFact as FirestoreFunFact } from "@/lib/types";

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

export default function InspirationPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [inspirationalQuotes, setInspirationalQuotes] = useState<Quote[]>([]);
  const [funFacts, setFunFacts] = useState<FunFact[]>([]);
  const [isLoadingInspiration, setIsLoadingInspiration] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load quotes and fun facts from Firestore on mount
  useEffect(() => {
    const loadInspiration = async () => {
      try {
        setIsLoadingInspiration(true);
        
        const [quotesData, factsData] = await Promise.all([
          getQuotes(),
          getFunFacts()
        ]);
        
        const convertQuotesToLegacy = (firestoreQuotes: FirestoreQuote[]): Quote[] => {
          return firestoreQuotes.map(quote => ({
            id: quote.id,
            name: quote.name,
            quote: quote.quote,
            imageUrl: quote.imageUrl,
            source: quote.source,
            likes: quote.likes,
            comments: quote.comments,
            isBookmarked: quote.featured
          }));
        };
        
        const convertFactsToLegacy = (firestoreFacts: FirestoreFunFact[]): FunFact[] => {
          return firestoreFacts.map(fact => ({
            id: fact.id,
            content: fact.content,
            source: fact.source,
            sourceUrl: fact.sourceUrl,
            imageUrl: fact.imageUrl,
            likes: fact.likes,
            comments: fact.comments,
            isBookmarked: fact.featured
          }));
        };
        
        setInspirationalQuotes(convertQuotesToLegacy(quotesData));
        setFunFacts(convertFactsToLegacy(factsData));
      } catch (error) {
        console.error('Error loading inspiration:', error);
        setInspirationalQuotes([]);
        setFunFacts([]);
      } finally {
        setIsLoadingInspiration(false);
      }
    };
    
    loadInspiration();
  }, []);

  const handleQuoteClick = (quote: Quote) => {
    router.push(`/inspiration/quotes/${quote.id}`);
  };

  const handleFactClick = (fact: FunFact) => {
    router.push(`/inspiration/facts/${fact.id}`);
  };

  const handleViewAllQuotes = () => {
    router.push("/inspiration/quotes");
  };

  const handleViewAllFacts = () => {
    router.push("/inspiration/facts");
  };

  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      <Navbar 
        title="Inspiration" 
        showOnLanding={true} 
      />

      <TabNavigation />

      {/* Body Content */}
      <main className="p-4 pt-6">
        {/* Loading State */}
        {isLoadingInspiration ? (
          <div className="space-y-6">
            {/* Quotes Section Skeleton */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
              </div>
              <div className="-mx-4 overflow-x-auto scrollbar-hide">
                <div className="flex gap-4 pb-2 px-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex-shrink-0 w-[280px]">
                      <div className="bg-white rounded-xl p-5 border border-gray-100">
                        <div className="flex items-start gap-3 mb-4">
                          <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse flex-shrink-0"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-32 animate-pulse"></div>
                          </div>
                        </div>
                        <div className="space-y-2 mb-4">
                          <div className="h-3 bg-gray-200 rounded w-full animate-pulse"></div>
                          <div className="h-3 bg-gray-200 rounded w-full animate-pulse"></div>
                          <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                        </div>
                        <div className="flex gap-2">
                          <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                          <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                          <div className="h-6 bg-gray-200 rounded w-8 animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Fun Facts Section Skeleton */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
              </div>
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white rounded-xl p-5 border border-gray-100">
                    <div className="space-y-2 mb-3">
                      <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                    </div>
                    <div className="h-3 bg-gray-200 rounded w-24 mb-3 animate-pulse"></div>
                    <div className="flex gap-2">
                      <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                      <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                      <div className="h-6 bg-gray-200 rounded w-8 animate-pulse"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <InspirationSection 
            quotes={inspirationalQuotes} 
            funFacts={funFacts}
            onViewAllQuotes={handleViewAllQuotes}
            onViewAllFacts={handleViewAllFacts}
            onQuoteClick={handleQuoteClick}
            onFactClick={handleFactClick}
            currentUser={currentUser}
            onSignInRequired={signInWithGoogle}
          />
        )}
      </main>
    </div>
  );
}


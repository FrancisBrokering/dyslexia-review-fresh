"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { InspirationDetailView } from "@/components/InspirationDetailView";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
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

export default function QuoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load quote from Firestore
  useEffect(() => {
    const loadQuote = async () => {
      if (!params.id) return;
      
      try {
        setIsLoading(true);
        
        const quotes = await getQuotes();
        const foundQuote = quotes.find((q: FirestoreQuote) => q.id === params.id);
        
        if (foundQuote) {
          setQuote({
            id: foundQuote.id,
            name: foundQuote.name,
            quote: foundQuote.quote,
            imageUrl: foundQuote.imageUrl,
            source: foundQuote.source,
            likes: foundQuote.likes,
            comments: foundQuote.comments,
            isBookmarked: foundQuote.featured
          });
        } else {
          // Quote not found, redirect back
          router.push('/inspiration');
        }
      } catch (error) {
        console.error('Error loading quote:', error);
        router.push('/inspiration');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadQuote();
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

  if (!quote) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Quote not found</div>
      </div>
    );
  }

  return (
    <InspirationDetailView
      item={quote}
      type="quote"
      onBack={handleBack}
      currentUser={currentUser}
      onSignIn={signInWithGoogle}
    />
  );
}


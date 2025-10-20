"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { InspirationDetailView } from "@/components/InspirationDetailView";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getFunFacts } from "@/lib/firestore-helpers";
import { FunFact as FirestoreFunFact } from "@/lib/types";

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

export default function FactDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [fact, setFact] = useState<FunFact | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load fact from Firestore
  useEffect(() => {
    const loadFact = async () => {
      if (!params.id) return;
      
      try {
        setIsLoading(true);
        
        const facts = await getFunFacts();
        const foundFact = facts.find((f: FirestoreFunFact) => f.id === params.id);
        
        if (foundFact) {
          setFact({
            id: foundFact.id,
            content: foundFact.content,
            source: foundFact.source,
            sourceUrl: foundFact.sourceUrl,
            imageUrl: foundFact.imageUrl,
            likes: foundFact.likes,
            comments: foundFact.comments,
            isBookmarked: foundFact.featured
          });
        } else {
          // Fact not found, redirect back
          router.push('/inspiration');
        }
      } catch (error) {
        console.error('Error loading fact:', error);
        router.push('/inspiration');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadFact();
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

  if (!fact) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Fact not found</div>
      </div>
    );
  }

  return (
    <InspirationDetailView
      item={fact}
      type="fact"
      onBack={handleBack}
      currentUser={currentUser}
      onSignIn={signInWithGoogle}
    />
  );
}


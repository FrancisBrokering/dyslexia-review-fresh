"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { UserBookmarksView } from "@/components/UserBookmarksView";

export default function BookmarksPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!user) {
        // Redirect to home if not logged in
        router.push("/");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleBack = () => {
    router.back();
  };

  const handleUserItemClick = (item: any, type: string) => {
    // Navigate to the appropriate detail view based on item type
    switch (type) {
      case 'tool':
        router.push(`/tools/${item.id}`);
        break;
      case 'quote':
        router.push(`/inspiration/quotes/${item.id}`);
        break;
      case 'funFact':
        router.push(`/inspiration/facts/${item.id}`);
        break;
      case 'book':
        router.push(`/books/${item.id}`);
        break;
      default:
        console.warn('Unknown item type:', type);
        return;
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <UserBookmarksView 
      onBack={handleBack}
      currentUser={currentUser}
      onItemClick={handleUserItemClick}
    />
  );
}


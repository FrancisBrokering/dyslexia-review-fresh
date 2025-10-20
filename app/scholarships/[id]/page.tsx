"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ScholarshipDetailView } from "@/components/ScholarshipDetailView";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

interface Scholarship {
  id: string;
  name: string;
  logo: string;
  description: string;
  websiteUrl: string;
  location: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
}

// Scholarship data - TODO: Move to Firestore
const scholarships: Scholarship[] = [
  {
    id: "s1",
    name: "Joseph James Morelli Legacy Foundation Scholarship",
    logo: "/scholarShips/josephJamesMorelli.webp",
    description: "The Joseph James Morelli Legacy Foundation supports high school and college students with dyslexia who wish to pursue a degree in a Science, Technology, Engineering or Mathematics (STEM) field.",
    websiteUrl: "https://morelli.foundation/",
    location: "USA",
    likes: 42,
    comments: 8,
  },
  {
    id: "s2",
    name: "Karina Eide Memorial College Scholarship",
    logo: "/scholarShips/dyslexicAdvantage.webp",
    description: "($2,500) For college students with dyslexia at 2-to-4-year colleges. No minimum GPA requirement! Students must have demonstrated financial need and dyslexia documentation.",
    websiteUrl: "https://www.dyslexicadvantage.org/karina-eide-awards/",
    location: "USA",
    likes: 35,
    comments: 12,
  },
];

export default function ScholarshipDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load scholarship
  useEffect(() => {
    if (!params.id) return;
    
    try {
      setIsLoading(true);
      
      const foundScholarship = scholarships.find(s => s.id === params.id);
      
      if (foundScholarship) {
        setScholarship(foundScholarship);
      } else {
        // Scholarship not found, redirect back
        router.push('/scholarships');
      }
    } catch (error) {
      console.error('Error loading scholarship:', error);
      router.push('/scholarships');
    } finally {
      setIsLoading(false);
    }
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

  if (!scholarship) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Scholarship not found</div>
      </div>
    );
  }

  return (
    <ScholarshipDetailView 
      scholarship={scholarship} 
      onBack={handleBack}
      currentUser={currentUser}
      onSignIn={signInWithGoogle}
    />
  );
}


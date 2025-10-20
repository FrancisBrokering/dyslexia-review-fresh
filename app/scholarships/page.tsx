"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { TabNavigation } from "@/components/TabNavigation";
import { ScholarshipSection } from "@/components/ScholarshipSection";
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
    likes: 0,
    comments: 0,
  },
  {
    id: "s2",
    name: "Karina Eide Memorial College Scholarship",
    logo: "/scholarShips/dyslexicAdvantage.webp",
    description: "($2,500) For college students with dyslexia at 2-to-4-year colleges. No minimum GPA requirement! Students must have demonstrated financial need and dyslexia documentation.",
    websiteUrl: "https://www.dyslexicadvantage.org/karina-eide-awards/",
    location: "USA",
    likes: 0,
    comments: 0,
  },
];

export default function ScholarshipsPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleScholarshipClick = (scholarship: Scholarship) => {
    router.push(`/scholarships/${scholarship.id}`);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      <Navbar 
        title="Scholarships" 
        showOnLanding={true} 
      />

      <TabNavigation />

      {/* Body Content */}
      <main className="p-4 pt-6">
        <ScholarshipSection 
          scholarships={scholarships}
          onScholarshipClick={handleScholarshipClick}
          currentUser={currentUser}
          onSignInRequired={signInWithGoogle}
        />
      </main>
    </div>
  );
}


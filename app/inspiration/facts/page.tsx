"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { InspirationListView } from "@/components/InspirationListView";
import { getFunFacts } from "@/lib/firestore-helpers";
import { FunFact as FirestoreFunFact } from "@/lib/types";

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

export default function FactsListPage() {
  const router = useRouter();
  const [facts, setFacts] = useState<FunFact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFacts = async () => {
      try {
        const factsData = await getFunFacts();
        const convertedFacts: FunFact[] = factsData.map((fact: FirestoreFunFact) => ({
          id: fact.id,
          content: fact.content,
          source: fact.source,
          sourceUrl: fact.sourceUrl,
          imageUrl: fact.imageUrl,
          likes: fact.likes,
          comments: fact.comments,
          isBookmarked: fact.featured
        }));
        setFacts(convertedFacts);
      } catch (error) {
        console.error('Error loading fun facts:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadFacts();
  }, []);

  const handleBack = () => {
    router.push("/inspiration");
  };

  const handleItemClick = (item: Quote | FunFact) => {
    router.push(`/inspiration/facts/${item.id}`);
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
      title="Fun Facts"
      items={facts}
      type="facts"
      onBack={handleBack}
      onItemClick={handleItemClick}
    />
  );
}


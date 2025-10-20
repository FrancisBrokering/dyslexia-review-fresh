"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ToolDetailView } from "@/components/ToolDetailView";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getTools } from "@/lib/firestore-helpers";
import { Tool as FirestoreTool } from "@/lib/types";

interface Tool {
  id: string;
  title: string;
  icon: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
  description?: string;
  source?: string;
  websiteUrl?: string;
}

export default function ToolDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load tool from Firestore
  useEffect(() => {
    const loadTool = async () => {
      if (!params.id) return;
      
      try {
        setIsLoading(true);
        
        // Load tools from all categories
        const [textToSpeech, speechToText, typingAssistant] = await Promise.all([
          getTools('textToSpeech'),
          getTools('speechToText'),
          getTools('typingAssistant')
        ]);
        
        const allTools = [...textToSpeech, ...speechToText, ...typingAssistant];
        const foundTool = allTools.find((t: FirestoreTool) => t.id === params.id);
        
        if (foundTool) {
          setTool({
            id: foundTool.id,
            title: foundTool.title,
            icon: foundTool.icon,
            likes: foundTool.likes,
            comments: foundTool.comments,
            isBookmarked: foundTool.featured,
            description: foundTool.description,
            source: foundTool.source,
            websiteUrl: foundTool.websiteUrl
          });
        } else {
          // Tool not found, redirect back
          router.push('/tools');
        }
      } catch (error) {
        console.error('Error loading tool:', error);
        router.push('/tools');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadTool();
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

  if (!tool) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Tool not found</div>
      </div>
    );
  }

  return (
    <ToolDetailView 
      tool={tool} 
      onBack={handleBack} 
      currentUser={currentUser}
      onSignIn={signInWithGoogle}
    />
  );
}


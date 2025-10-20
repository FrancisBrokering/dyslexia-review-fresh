"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ToolListView } from "@/components/ToolListView";
import { auth } from "@/lib/firebase";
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
}

export default function TypingAssistantListPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [tools, setTools] = useState<Tool[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load tools from Firestore
  useEffect(() => {
    const loadTools = async () => {
      try {
        setIsLoading(true);
        const typingAssistantTools = await getTools('typingAssistant');
        
        // Convert Firestore tools to legacy format for compatibility
        const convertedTools: Tool[] = typingAssistantTools.map((tool: FirestoreTool) => ({
          id: tool.id,
          title: tool.title,
          icon: tool.icon,
          likes: tool.likes,
          comments: tool.comments,
          isBookmarked: tool.featured,
          description: tool.description,
          source: tool.source
        }));
        
        setTools(convertedTools);
      } catch (error) {
        console.error('Error loading tools:', error);
        setTools([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadTools();
  }, []);

  const handleBack = () => {
    router.push('/tools');
  };

  const handleToolClick = (tool: Tool) => {
    router.push(`/tools/${tool.id}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <ToolListView 
      title="Writing Assistant"
      tools={tools}
      onBack={handleBack}
      onToolClick={handleToolClick}
    />
  );
}


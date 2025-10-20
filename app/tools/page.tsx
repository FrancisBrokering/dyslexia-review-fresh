"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { TabNavigation } from "@/components/TabNavigation";
import { ToolSection } from "@/components/ToolSection";
import { SignInModal } from "@/components/SignInModal";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getTools } from "@/lib/firestore-helpers";
import { Tool as FirestoreTool } from "@/lib/types";
import { Plus } from "lucide-react";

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

// Component that handles search params
function SearchParamsHandler({ 
  currentUser, 
  setShowSignInModal 
}: { 
  currentUser: FirebaseUser | null; 
  setShowSignInModal: (show: boolean) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const showSignIn = searchParams.get('showSignIn');
    if (showSignIn === 'true' && !currentUser) {
      setShowSignInModal(true);
      // Remove the query parameter from URL
      router.replace('/tools', { scroll: false });
    }
  }, [searchParams, currentUser, router, setShowSignInModal]);

  return null;
}

function ToolsPageContent() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [textToSpeechTools, setTextToSpeechTools] = useState<Tool[]>([]);
  const [speechToTextTools, setSpeechToTextTools] = useState<Tool[]>([]);
  const [typingAssistantTools, setTypingAssistantTools] = useState<Tool[]>([]);
  const [isLoadingTools, setIsLoadingTools] = useState(true);
  const [showSignInModal, setShowSignInModal] = useState(false);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      // Close modal if user signs in
      if (user) {
        setShowSignInModal(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Load tools from Firestore on mount
  useEffect(() => {
    const loadTools = async () => {
      try {
        setIsLoadingTools(true);
        
        // Load tools by category
        const [textToSpeech, speechToText, typingAssistant] = await Promise.all([
          getTools('textToSpeech'),
          getTools('speechToText'),
          getTools('typingAssistant')
        ]);
        
        // Convert Firestore tools to legacy format for compatibility
        const convertToLegacyFormat = (firestoreTools: FirestoreTool[]): Tool[] => {
          return firestoreTools.map(tool => ({
            id: tool.id,
            title: tool.title,
            icon: tool.icon,
            likes: tool.likes,
            comments: tool.comments,
            isBookmarked: tool.featured,
            description: tool.description,
            source: tool.source
          }));
        };
        
        setTextToSpeechTools(convertToLegacyFormat(textToSpeech));
        setSpeechToTextTools(convertToLegacyFormat(speechToText));
        setTypingAssistantTools(convertToLegacyFormat(typingAssistant));
      } catch (error) {
        console.error('Error loading tools:', error);
        setTextToSpeechTools([]);
        setSpeechToTextTools([]);
        setTypingAssistantTools([]);
      } finally {
        setIsLoadingTools(false);
      }
    };
    
    loadTools();
  }, []);

  const handleToolClick = (tool: Tool) => {
    router.push(`/tools/${tool.id}`);
  };

  const handleViewAll = (category: string) => {
    router.push(`/tools/${category}`);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      {/* Wrap SearchParamsHandler in Suspense */}
      <Suspense fallback={null}>
        <SearchParamsHandler 
          currentUser={currentUser} 
          setShowSignInModal={setShowSignInModal} 
        />
      </Suspense>

      <Navbar 
        title="Tools" 
        showOnLanding={true} 
      />

      <TabNavigation />

      {/* Sign In Modal */}
      <SignInModal 
        isOpen={showSignInModal} 
        onClose={() => setShowSignInModal(false)} 
      />

      {/* Body Content */}
      <main className="p-4 pt-6">
        {/* Loading State */}
        {isLoadingTools ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-8 animate-pulse"></div>
                </div>
                <div className="-mx-4 overflow-x-auto scrollbar-hide">
                  <div className="grid grid-rows-2 grid-flow-col gap-2 pb-2 px-4">
                    {[1, 2, 3, 4].map((j) => (
                      <div key={j} className="flex-shrink-0 w-[300px] bg-white rounded-xl p-4 border border-gray-100">
                        <div className="flex gap-3 items-center">
                          <div className="flex-shrink-0 w-16 h-16 bg-gray-200 rounded-xl animate-pulse"></div>
                          <div className="flex-1">
                            <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
                            <div className="flex gap-2">
                              <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                              <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                              <div className="h-6 bg-gray-200 rounded w-8 animate-pulse"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <ToolSection
              title="Text to Speech"
              tools={textToSpeechTools}
              onViewAll={() => handleViewAll("text-to-speech")}
              onToolClick={handleToolClick}
              currentUser={currentUser}
              onSignInRequired={signInWithGoogle}
            />
            <ToolSection
              title="Speech to Text"
              tools={speechToTextTools}
              onViewAll={() => handleViewAll("speech-to-text")}
              onToolClick={handleToolClick}
              currentUser={currentUser}
              onSignInRequired={signInWithGoogle}
            />
            <ToolSection
              title="Writing Assistant"
              tools={typingAssistantTools}
              onViewAll={() => handleViewAll("typing-assistant")}
              onToolClick={handleToolClick}
              currentUser={currentUser}
              onSignInRequired={signInWithGoogle}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default function ToolsPage() {
  return <ToolsPageContent />;
}

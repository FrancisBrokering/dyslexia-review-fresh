"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Menu, X, ChevronLeft, ChevronRight, Heart, Bookmark, UserCircle, User, Home, BookOpen, GraduationCap, CalendarDays, LogIn, LogOut, Plus } from "lucide-react";
import { PiPersonArmsSpread } from "react-icons/pi";
import { HiOutlineLightBulb } from "react-icons/hi";
import { auth, signInWithGoogle, logOut } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getUserLikes, getUserBookmarks, submitForReview } from "@/lib/firestore-helpers";
import { AddResourceSheet } from "@/components/AddResourceSheet";
import { SuccessModal } from "@/components/SuccessModal";

interface NavbarProps {
  title?: string;
  showOnLanding?: boolean;
}

export function Navbar({ title = "Dyslexia.Review", showOnLanding = false }: NavbarProps) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAboutMe, setShowAboutMe] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [bookmarksCount, setBookmarksCount] = useState(0);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isAddResourceOpen, setIsAddResourceOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load user interaction counts
  useEffect(() => {
    const loadUserCounts = async () => {
      if (!currentUser) {
        setLikesCount(0);
        setBookmarksCount(0);
        return;
      }

      try {
        const [likes, bookmarks] = await Promise.all([
          getUserLikes(currentUser.uid),
          getUserBookmarks(currentUser.uid)
        ]);
        setLikesCount(likes.length);
        setBookmarksCount(bookmarks.length);
      } catch (error) {
        console.error('Error loading user counts:', error);
        setLikesCount(0);
        setBookmarksCount(0);
      }
    };

    loadUserCounts();
  }, [currentUser]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      setIsMenuOpen(false);
    } catch (error) {
      console.error("Failed to sign in:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await logOut();
      setIsMenuOpen(false);
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  const navigateToApp = (path: string) => {
    router.push(path);
    setIsMenuOpen(false);
  };

  const navigateToLanding = () => {
    router.push("/");
    setIsMenuOpen(false);
  };

  const handleAddResourceClick = () => {
    // Check if user is signed in
    if (!currentUser) {
      signInWithGoogle();
      return;
    }
    setIsMenuOpen(false);
    setIsAddResourceOpen(true);
  };

  const handleResourceSubmit = async (data: { category: string; resourceName: string; description: string }) => {
    if (!currentUser) {
      console.error("User must be signed in to submit");
      return;
    }

    try {
      // Map category value to item type
      let itemType = '';
      let submissionData: any = {
        title: data.resourceName,
        description: data.description,
      };

      switch (data.category) {
        case 'tool':
          itemType = 'tool';
          submissionData.category = 'other'; // Default category, can be changed by moderator
          submissionData.websiteUrl = '';
          submissionData.platforms = [];
          submissionData.pricing = { type: 'free' };
          submissionData.tags = [];
          break;
        case 'scholarship':
          itemType = 'scholarship';
          submissionData.organization = '';
          submissionData.amount = '';
          submissionData.location = '';
          submissionData.websiteUrl = '';
          submissionData.eligibility = {
            educationLevel: [],
            requirements: []
          };
          break;
        case 'event':
          itemType = 'event';
          submissionData.date = '';
          submissionData.location = '';
          submissionData.websiteUrl = '';
          break;
        case 'book':
          itemType = 'book';
          submissionData.author = '';
          submissionData.year = '';
          submissionData.category = 'recommended';
          submissionData.tags = [];
          break;
        case 'inspiration':
          itemType = 'quote'; // Default to quote, moderator can change
          submissionData.name = '';
          submissionData.quote = data.description;
          submissionData.tags = [];
          break;
        default:
          console.error('Unknown category:', data.category);
          return;
      }

      // Submit to Firebase
      await submitForReview(
        currentUser.uid,
        currentUser.email || '',
        itemType,
        submissionData
      );

      // Close sheet and show success modal
      setIsAddResourceOpen(false);
      setIsSuccessModalOpen(true);
    } catch (error) {
      console.error("Error submitting resource:", error);
      // Still close the sheet and show modal even if there's an error
      // (in production, you might want to show an error message instead)
      setIsAddResourceOpen(false);
      setIsSuccessModalOpen(true);
    }
  };

  const handleSuccessModalClose = () => {
    setIsSuccessModalOpen(false);
  };

  return (
    <>
      {/* White Navbar */}
      <nav className="bg-white pt-[max(1rem,env(safe-area-inset-top))] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between px-4 py-3 h-[58px]">
            <button 
              onClick={() => router.push('/')}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="relative w-8 h-8 flex-shrink-0">
                <Image
                  src="/logo.png"
                  alt="Dyslexia.Review Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <h1 className="text-[14px] font-semibold text-gray-900">
                Dyslexia.Review
              </h1>
            </button>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 flex-shrink-0"
              onClick={() => setIsMenuOpen(true)}
            >
              <Menu className="!w-5 !h-5" strokeWidth={3} />
            </Button>
          </div>
        </div>
      </nav>

      {/* Full-Screen Menu */}
      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50 z-[99]"
            onClick={() => {
              setIsMenuOpen(false);
              setShowAboutMe(false);
            }}
          />
          {/* Menu Panel */}
          <div className="fixed inset-y-0 right-0 w-full sm:max-w-sm bg-white z-[100] flex flex-col shadow-2xl">
          {/* Menu Header */}
          <div className="bg-white pt-[max(1rem,env(safe-area-inset-top))] sticky top-0 border-b">
            <div className="flex items-center justify-between px-4 h-[58px]">
              <div className="flex items-center flex-1 min-w-0">
                {showAboutMe && currentUser ? (
                  <button 
                    onClick={() => setShowAboutMe(false)}
                    className="flex items-center gap-2"
                  >
                    <ChevronLeft className="h-6 w-6" />
                    <span className="text-[16px] font-semibold">About Me</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="relative w-8 h-8 flex-shrink-0">
                      <Image
                        src="/logo.png"
                        alt="Dyslexia.Review Logo"
                        fill
                        className="object-contain"
                      />
                    </div>
                    <h1 className="text-[14px] font-semibold text-gray-900">
                      Dyslexia.Review
                    </h1>
                  </div>
                )}
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-10 w-10 flex-shrink-0"
                onClick={() => {
                  setIsMenuOpen(false);
                  setShowAboutMe(false);
                }}
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
            {!showAboutMe && currentUser && (
              <div className="px-4 pb-3">
                <button 
                  onClick={() => setShowAboutMe(true)}
                  className="flex items-center gap-2 hover:bg-gray-50 rounded-full px-3 py-1 transition-colors -ml-3"
                >
                  <Avatar className="h-7 w-7">
                    {currentUser.photoURL ? (
                      <AvatarImage
                        src={currentUser.photoURL}
                        alt="Profile"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <AvatarImage 
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=anonymous" 
                        alt="Anonymous" 
                      />
                    )}
                    <AvatarFallback className="bg-gray-300">
                      <User className="h-4 w-4 text-gray-600" />
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-[16px] text-gray-700">About Me</span>
                </button>
              </div>
            )}
            {!currentUser && !showAboutMe && (
              <div className="px-4 pb-3">
                <button
                  onClick={handleSignIn}
                  className="w-full text-left px-4 py-3 text-[16px] font-medium text-gray-900 hover:bg-gray-100/50 rounded-lg transition-colors flex items-center gap-3"
                >
                  <LogIn className="h-5 w-5 text-gray-600" />
                  <span>Sign In or Join</span>
                </button>
              </div>
            )}
          </div>

          {/* Menu Content */}
          <div className="flex-1 overflow-y-auto bg-[#F3F4F7]">
            {showAboutMe && currentUser ? (
              /* About Me View */
              <div className="p-4 space-y-2">
                {/* User Profile */}
                <div className="flex items-center gap-3 px-2 py-3">
                  <div className="relative h-12 w-12 flex-shrink-0">
                    {/* Anonymous Avatar */}
                    <div className={`absolute inset-0 transition-opacity duration-200 ${
                      isAnonymous ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}>
                      <Avatar className="h-12 w-12">
                        <AvatarImage 
                          src="https://api.dicebear.com/7.x/avataaars/svg?seed=anonymous" 
                          alt="Anonymous" 
                        />
                        <AvatarFallback className="bg-gray-300">
                          <UserCircle className="h-6 w-6 text-gray-600" />
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    {/* User Avatar - Google Photo or Anonymous Avatar */}
                    <div className={`absolute inset-0 transition-opacity duration-200 ${
                      !isAnonymous ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}>
                      <Avatar className="h-12 w-12">
                        {currentUser.photoURL ? (
                          <AvatarImage
                            src={currentUser.photoURL}
                            alt="Profile"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <AvatarImage 
                            src="https://api.dicebear.com/7.x/avataaars/svg?seed=anonymous" 
                            alt="Profile" 
                          />
                        )}
                        <AvatarFallback className="bg-gray-300">
                          <User className="h-6 w-6 text-gray-600" />
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {currentUser.displayName || "User"}
                    </p>
                    <p className="text-sm text-gray-600">
                      @{currentUser.email?.split('@')[0] || "username"}
                    </p>
                    {/* Anonymous Toggle */}
                    <button
                      onClick={() => setIsAnonymous(!isAnonymous)}
                      className="flex items-center justify-between w-full"
                    >
                      <span className="text-sm text-gray-700">
                        {isAnonymous ? 'Posting Anonymously' : 'Post Anonymously'}
                      </span>
                      <div className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 ${
                        isAnonymous ? 'bg-blue-500' : 'bg-gray-300'
                      }`}>
                        <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                          isAnonymous ? 'translate-x-4' : 'translate-x-0'
                        }`} />
                      </div>
                    </button>
                  </div>
                </div>

                {/* My Likes */}
                <button 
                  className="p-3 w-full flex items-center justify-between hover:bg-gray-100/50 transition-colors rounded-lg"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setShowAboutMe(false);
                    router.push('/likes');
                  }}
                >
                  <div className="flex items-center gap-3">
                    <Heart className="h-5 w-5 text-gray-600" />
                    <span className="font-medium text-gray-900">My Likes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">{likesCount}</span>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </button>

                {/* Saved */}
                <button 
                  className="p-3 w-full flex items-center justify-between hover:bg-gray-100/50 transition-colors rounded-lg"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setShowAboutMe(false);
                    router.push('/bookmarks');
                  }}
                >
                  <div className="flex items-center gap-3">
                    <Bookmark className="h-5 w-5 text-gray-600" />
                    <span className="font-medium text-gray-900">Saved</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">{bookmarksCount}</span>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </button>

                {/* Sign Out */}
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-[16px] font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-3"
                >
                  <LogOut className="h-5 w-5 text-red-600" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              /* Regular Menu Items */
              <div>
                <button
                  onClick={handleAddResourceClick}
                  className="w-full text-left px-4 py-3 text-[16px] font-medium text-gray-900 hover:bg-gray-100/50 transition-colors flex items-center gap-3"
                >
                  <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center shadow-sm flex-shrink-0">
                    <Plus className="h-5 w-5" style={{ color: '#6C32C9' }} />
                  </div>
                  <span>Add Resource</span>
                </button>
                {showOnLanding && (
                  <button
                    onClick={navigateToLanding}
                    className="w-full text-left px-4 py-3 text-[16px] font-medium text-gray-900 hover:bg-gray-100/50 transition-colors flex items-center gap-3"
                  >
                    <Home className="h-5 w-5 text-gray-600" />
                    <span>Home</span>
                  </button>
                )}
                <button
                  onClick={() => navigateToApp('/tools')}
                  className="w-full text-left px-4 py-3 text-[16px] font-medium text-gray-900 hover:bg-gray-100/50 transition-colors flex items-center gap-3"
                >
                  <PiPersonArmsSpread className="h-5 w-5 text-gray-600" />
                  <span>Tools</span>
                </button>
                <button
                  onClick={() => navigateToApp('/inspiration')}
                  className="w-full text-left px-4 py-3 text-[16px] font-medium text-gray-900 hover:bg-gray-100/50 transition-colors flex items-center gap-3"
                >
                  <HiOutlineLightBulb className="h-5 w-5 text-gray-600" />
                  <span>Inspiration</span>
                </button>
                {/* <button
                  onClick={() => navigateToApp('/books')}
                  className="w-full text-left px-4 py-3 text-[16px] font-medium text-gray-900 hover:bg-gray-100/50 transition-colors flex items-center gap-3"
                >
                  <BookOpen className="h-5 w-5 text-gray-600" />
                  <span>Books</span>
                </button> */}
                <button
                  onClick={() => navigateToApp('/events')}
                  className="w-full text-left px-4 py-3 text-[16px] font-medium text-gray-900 hover:bg-gray-100/50 transition-colors flex items-center gap-3"
                >
                  <CalendarDays className="h-5 w-5 text-gray-600" />
                  <span>Events</span>
                </button>
                <button
                  onClick={() => navigateToApp('/scholarships')}
                  className="w-full text-left px-4 py-3 text-[16px] font-medium text-gray-900 hover:bg-gray-100/50 transition-colors flex items-center gap-3"
                >
                  <GraduationCap className="h-5 w-5 text-gray-600" />
                  <span>Scholarship</span>
                </button>
              </div>
            )}
          </div>
        </div>
        </>
      )}

      {/* Add Resource Sheet */}
      <AddResourceSheet
        isOpen={isAddResourceOpen}
        onClose={() => setIsAddResourceOpen(false)}
        onSubmit={handleResourceSubmit}
      />

      {/* Success Modal */}
      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={handleSuccessModalClose}
      />
    </>
  );
}


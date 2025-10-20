"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { TabNavigation } from "@/components/TabNavigation";
import { BookSection } from "@/components/BookSection";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getBooks } from "@/lib/firestore-helpers";
import { Book as FirestoreBook } from "@/lib/types";

interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  coverColor?: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
  description?: string;
  year?: string;
}

export default function BooksPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [booksAndResources, setBooksAndResources] = useState<Book[]>([]);
  const [childrenBooks, setChildrenBooks] = useState<Book[]>([]);
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load books from Firestore on mount
  useEffect(() => {
    const loadBooks = async () => {
      try {
        setIsLoadingBooks(true);
        
        const allBooks = await getBooks();
        
        const convertToLegacyFormat = (firestoreBooks: FirestoreBook[]): Book[] => {
          return firestoreBooks.map(book => ({
            id: book.id,
            title: book.title,
            author: book.author,
            coverImage: book.coverImage,
            coverColor: book.coverColor,
            likes: book.likes,
            comments: book.comments,
            isBookmarked: book.featured,
            description: book.description,
            year: book.year
          }));
        };
        
        const resourceBooks = allBooks.filter(book => 
          book.category === 'recommended' || 
          book.category === 'research' || 
          book.category === 'guide' || 
          book.category === 'memoir'
        );
        const childBooks = allBooks.filter(book => book.category === 'children');
        
        setBooksAndResources(convertToLegacyFormat(resourceBooks));
        setChildrenBooks(convertToLegacyFormat(childBooks));
      } catch (error) {
        console.error('Error loading books:', error);
        setBooksAndResources([]);
        setChildrenBooks([]);
      } finally {
        setIsLoadingBooks(false);
      }
    };
    
    loadBooks();
  }, []);

  const handleBookClick = (book: Book) => {
    router.push(`/books/${book.id}`);
  };

  const handleViewAll = (category: string) => {
    router.push(`/books/${category}`);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      <Navbar 
        title="Books" 
        showOnLanding={true} 
      />

      <TabNavigation />

      {/* Body Content */}
      <main className="p-4 pt-6">
        {/* Loading State */}
        {isLoadingBooks ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-6 bg-gray-200 rounded w-40 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
                </div>
                <div className="-mx-4 overflow-x-auto scrollbar-hide">
                  <div className="flex gap-4 pb-2 px-4">
                    {[1, 2, 3, 4].map((j) => (
                      <div key={j} className="flex-shrink-0 w-[140px]">
                        <div className="bg-white rounded-xl p-3 border border-gray-100">
                          <div className="w-full h-[180px] bg-gray-200 rounded-lg mb-3 animate-pulse"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                            <div className="flex gap-2 mt-3">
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
            <BookSection
              title="Books & Resources"
              books={booksAndResources}
              onViewAll={() => handleViewAll("resources")}
              onBookClick={handleBookClick}
              currentUser={currentUser}
              onSignInRequired={signInWithGoogle}
            />
            <BookSection
              title="Books for Children"
              books={childrenBooks}
              onViewAll={() => handleViewAll("children")}
              onBookClick={handleBookClick}
              currentUser={currentUser}
              onSignInRequired={signInWithGoogle}
            />
          </>
        )}
      </main>
    </div>
  );
}


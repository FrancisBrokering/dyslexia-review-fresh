"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { BookDetailView } from "@/components/BookDetailView";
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

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load book from Firestore
  useEffect(() => {
    const loadBook = async () => {
      if (!params.id) return;
      
      try {
        setIsLoading(true);
        
        const allBooks = await getBooks();
        const foundBook = allBooks.find((b: FirestoreBook) => b.id === params.id);
        
        if (foundBook) {
          setBook({
            id: foundBook.id,
            title: foundBook.title,
            author: foundBook.author,
            coverImage: foundBook.coverImage,
            coverColor: foundBook.coverColor,
            likes: foundBook.likes,
            comments: foundBook.comments,
            isBookmarked: foundBook.featured,
            description: foundBook.description,
            year: foundBook.year
          });
        } else {
          // Book not found, redirect back
          router.push('/books');
        }
      } catch (error) {
        console.error('Error loading book:', error);
        router.push('/books');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadBook();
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

  if (!book) {
    return (
      <div className="min-h-screen bg-[#F3F4F7] flex items-center justify-center">
        <div className="text-gray-500">Book not found</div>
      </div>
    );
  }

  return (
    <BookDetailView 
      book={book} 
      onBack={handleBack}
      currentUser={currentUser}
      onSignIn={signInWithGoogle}
    />
  );
}


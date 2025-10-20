"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

export default function ContactPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      <Navbar 
        title="Contact Us" 
        showOnLanding={true}
      />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8 space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Contact Us</h1>
          </div>

          <div className="space-y-6 text-gray-700">
            <section>
              <p className="leading-relaxed">
                We'd love to hear from you! Whether you have questions, feedback, or need assistance using Dyslexia Review, our team is here to help. Please reach out to us at <a href="mailto:support@dyslexia.review" className="text-[#6C32C9] hover:text-[#5A28A8] underline">support@dyslexia.review</a>, and we'll get back to you as soon as possible. Your input helps us improve the platform and make it more accessible for everyone.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Bottom spacing for mobile */}
      <div className="h-8"></div>
    </div>
  );
}


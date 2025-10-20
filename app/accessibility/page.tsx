"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

export default function AccessibilityPage() {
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
        title="Accessibility" 
        showOnLanding={true}
      />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8 space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Accessibility Statement</h1>
            <p className="text-sm text-gray-600">Last Updated: October 2025</p>
          </div>

          <div className="space-y-6 text-gray-700">
            {/* Introduction */}
            <section>
              <p className="leading-relaxed">
                At Dyslexia Review, we are committed to making our platform accessible and usable for everyone — including people with dyslexia, learning differences, and other disabilities. Accessibility is central to our mission of empowering users to find and share resources that support reading, writing, and learning success.
              </p>
            </section>

            {/* Our Commitment */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Our Commitment</h2>
              <p className="leading-relaxed mb-3">
                We are actively working toward meeting the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA standards. These guidelines help make web content more accessible for people with disabilities and more user-friendly for everyone.
              </p>
              <p className="leading-relaxed">
                While we are not fully compliant at this time, accessibility is an ongoing process. We are continuously reviewing, testing, and updating our site to identify and address accessibility barriers. Accessibility improvements are built into our regular development and design processes.
              </p>
            </section>

            {/* Ongoing Improvements */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Ongoing Improvements</h2>
              <p className="leading-relaxed mb-3">
                To strengthen our accessibility efforts, we:
              </p>
              <div className="space-y-2">
                <p className="leading-relaxed">
                  • Prioritize accessibility fixes as part of ongoing product updates.
                </p>
                <p className="leading-relaxed">
                  • Integrate accessibility best practices into our UX and design workflows.
                </p>
                <p className="leading-relaxed">
                  • Seek feedback from people with dyslexia and diverse accessibility needs through usability testing and community input.
                </p>
              </div>
            </section>

            {/* Known Limitations */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Known Limitations</h2>
              <p className="leading-relaxed">
                Some areas of our website and certain third-party content or integrations (such as embedded forms, videos, or external links) may not yet meet full accessibility standards. We are working closely with partners and developers to improve accessibility wherever possible.
              </p>
            </section>

            {/* Feedback and Contact */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Feedback and Contact</h2>
              <p className="leading-relaxed mb-3">
                We welcome your feedback — it helps us make the platform better for everyone.
              </p>
              <p className="leading-relaxed mb-3">
                If you encounter any accessibility barriers or difficulty using our site, please let us know:
              </p>
              <p className="leading-relaxed mb-3">
                <strong>Email:</strong> <a href="mailto:support@dyslexia.review" className="text-[#6C32C9] hover:text-[#5A28A8] underline">Support@dyslexia.review</a>
              </p>
              <p className="leading-relaxed">
                We will review your message and respond within 3–7 business days.
              </p>
            </section>

            {/* Accessibility Support */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Accessibility Support</h2>
              <p className="leading-relaxed">
                If you need assistance accessing any content or completing any action on our website, please contact us directly.
              </p>
            </section>

            {/* Legal Disclaimer */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Legal Disclaimer</h2>
              <p className="leading-relaxed">
                Dyslexia Review is committed to accessibility and inclusion. We recognize that achieving full WCAG 2.2 Level AA compliance is an ongoing process, and we are continuously making improvements. By maintaining transparency about our accessibility journey and taking corrective actions as needed, we aim to meet both the spirit and letter of accessibility laws, including the Americans with Disabilities Act (ADA) and Section 508 of the Rehabilitation Act.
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


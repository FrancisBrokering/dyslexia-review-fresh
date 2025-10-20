"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

export default function TermsPage() {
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
        title="Terms & Conditions" 
        showOnLanding={true}
      />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8 space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms and Conditions</h1>
            <p className="text-sm text-gray-600">Last updated: October 15, 2025</p>
          </div>

          <div className="space-y-6 text-gray-700">
            {/* Introduction */}
            <section>
              <p className="leading-relaxed">
                Welcome to Dyslexia.Review! By using our platform, you agree to these terms and conditions. 
                Please read them carefully before using our services.
              </p>
            </section>

            {/* About Our Platform */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">1. About Our Platform</h2>
              <p className="leading-relaxed mb-3">
                Dyslexia.Review is a community-driven platform that provides resources, tools, and inspiration 
                for individuals with dyslexia, their families, educators, and supporters. Our mission is to make 
                dyslexia resources accessible and easy to find.
              </p>
            </section>

            {/* User Accounts */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">2. User Accounts</h2>
              <div className="space-y-2">
                <p className="leading-relaxed">
                  • You may browse our platform without an account
                </p>
                <p className="leading-relaxed">
                  • To like, bookmark, or submit resources, you need to sign in with Google
                </p>
                <p className="leading-relaxed">
                  • You are responsible for maintaining the security of your account
                </p>
                <p className="leading-relaxed">
                  • You may choose to post anonymously, but you must still follow our community guidelines
                </p>
              </div>
            </section>

            {/* Resource Submission */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Resource Submission</h2>
              <div className="space-y-2">
                <p className="leading-relaxed">
                  When you submit a resource to our platform:
                </p>
                <p className="leading-relaxed">
                  • You confirm that the information you provide is accurate to the best of your knowledge
                </p>
                <p className="leading-relaxed">
                  • All submissions go through a review process before being published
                </p>
                <p className="leading-relaxed">
                  • We reserve the right to edit, modify, or reject any submission
                </p>
                <p className="leading-relaxed">
                  • You grant us permission to display your submission on our platform
                </p>
                <p className="leading-relaxed">
                  • You should not submit copyrighted material without proper authorization
                </p>
              </div>
            </section>

            {/* Community Guidelines */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Community Guidelines</h2>
              <div className="space-y-2">
                <p className="leading-relaxed">
                  We strive to maintain a supportive and respectful community. You agree not to:
                </p>
                <p className="leading-relaxed">
                  • Post offensive, discriminatory, or harmful content
                </p>
                <p className="leading-relaxed">
                  • Spam or submit misleading information
                </p>
                <p className="leading-relaxed">
                  • Harass or bully other users
                </p>
                <p className="leading-relaxed">
                  • Violate any applicable laws or regulations
                </p>
                <p className="leading-relaxed">
                  • Impersonate others or misrepresent your affiliation
                </p>
              </div>
            </section>

            {/* User-Generated Content */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">5. User-Generated Content</h2>
              <p className="leading-relaxed mb-3">
                Content submitted by users, including reviews, ratings, and resource submissions, represents 
                the opinions of individual community members and not necessarily those of Dyslexia.Review.
              </p>
              <p className="leading-relaxed">
                We do not endorse or guarantee the accuracy, effectiveness, or safety of any tools, resources, 
                or services listed on our platform. Users should conduct their own research and due diligence 
                before using any resource.
              </p>
            </section>

            {/* Privacy and Data */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Privacy and Data</h2>
              <div className="space-y-2">
                <p className="leading-relaxed">
                  • We collect minimal personal information (email and display name via Google authentication)
                </p>
                <p className="leading-relaxed">
                  • Your likes, bookmarks, and submissions are stored securely
                </p>
                <p className="leading-relaxed">
                  • We do not sell your personal information to third parties
                </p>
                <p className="leading-relaxed">
                  • You can request deletion of your data by contacting us
                </p>
              </div>
            </section>

            {/* Intellectual Property */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Intellectual Property</h2>
              <p className="leading-relaxed mb-3">
                The design, layout, and functionality of Dyslexia.Review are protected by copyright and other 
                intellectual property rights. You may not copy, modify, or redistribute our platform without 
                permission.
              </p>
              <p className="leading-relaxed">
                Resource names, logos, and descriptions submitted by users may be subject to their own copyrights 
                and trademarks. We respect intellectual property rights and will remove content upon valid request.
              </p>
            </section>

            {/* Disclaimer of Warranties */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Disclaimer of Warranties</h2>
              <p className="leading-relaxed mb-3">
                Dyslexia.Review is provided "as is" without any warranties, express or implied. We do not 
                guarantee that:
              </p>
              <div className="space-y-2">
                <p className="leading-relaxed">
                  • The platform will be error-free or uninterrupted
                </p>
                <p className="leading-relaxed">
                  • Any resources listed will be suitable for your specific needs
                </p>
                <p className="leading-relaxed">
                  • All information is complete, accurate, or up-to-date
                </p>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Limitation of Liability</h2>
              <p className="leading-relaxed">
                To the maximum extent permitted by law, Dyslexia.Review and its operators shall not be liable 
                for any indirect, incidental, special, or consequential damages arising from your use of the 
                platform or any resources found through it.
              </p>
            </section>

            {/* Educational Purpose */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Educational Purpose Only</h2>
              <p className="leading-relaxed">
                This platform provides educational information and community resources. It is not a substitute 
                for professional medical, educational, or legal advice. Always consult with qualified professionals 
                regarding dyslexia assessment, diagnosis, and intervention strategies.
              </p>
            </section>

            {/* Moderation and Removal */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Moderation and Removal</h2>
              <p className="leading-relaxed">
                We reserve the right to remove any content, suspend, or terminate user accounts that violate 
                these terms or our community guidelines, at our sole discretion and without prior notice.
              </p>
            </section>

            {/* Changes to Terms */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">12. Changes to Terms</h2>
              <p className="leading-relaxed">
                We may update these terms from time to time. Continued use of the platform after changes 
                constitutes acceptance of the revised terms. We will update the "Last updated" date at the 
                top of this page when changes are made.
              </p>
            </section>

            {/* Third-Party Links */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">13. Third-Party Links</h2>
              <p className="leading-relaxed">
                Our platform contains links to third-party websites and resources. We are not responsible for 
                the content, privacy practices, or availability of these external sites. Clicking on third-party 
                links is at your own risk.
              </p>
            </section>

            {/* Termination */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">14. Termination</h2>
              <p className="leading-relaxed">
                You may stop using our platform at any time. We reserve the right to terminate or suspend 
                access to our services for any reason, including violation of these terms.
              </p>
            </section>

            {/* Governing Law */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">15. Governing Law</h2>
              <p className="leading-relaxed">
                These terms shall be governed by and construed in accordance with applicable laws, without 
                regard to conflict of law principles.
              </p>
            </section>

            {/* Contact Us */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">16. Contact Us</h2>
              <p className="leading-relaxed">
                If you have any questions about these Terms and Conditions, please contact us through our 
                platform or via email.
              </p>
            </section>

            {/* Acceptance */}
            <section className="border-t pt-6">
              <p className="leading-relaxed font-medium text-gray-900">
                By using Dyslexia.Review, you acknowledge that you have read, understood, and agree to be 
                bound by these Terms and Conditions.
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


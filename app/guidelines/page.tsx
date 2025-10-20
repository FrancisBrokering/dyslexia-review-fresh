"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { CheckCircle2 } from "lucide-react";

export default function GuidelinesPage() {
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
        title="Posting Guidelines" 
        showOnLanding={true}
      />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8 space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Community Guidelines</h1>
            <p className="text-lg text-gray-600">Help us build a supportive community for people with dyslexia</p>
          </div>

          <div className="space-y-6 text-gray-700">
            {/* Introduction */}
            <section>
              <p className="leading-relaxed">
                Thank you for contributing to Dyslexia.Review! Our community thrives because of helpful members 
                like you who share valuable resources. Please follow these guidelines to ensure your submissions 
                are helpful and appropriate.
              </p>
            </section>

            {/* What to Submit */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                What to Submit
              </h2>
              <div className="space-y-3 ml-7">
                <div>
                  <p className="font-medium text-gray-900">Tools</p>
                  <p className="text-sm text-gray-600">
                    Apps, software, browser extensions, or online services that help people with dyslexia. 
                    Examples: text-to-speech tools, reading assistants, note-taking apps, spell checkers.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Books</p>
                  <p className="text-sm text-gray-600">
                    Books about dyslexia, written by people with dyslexia, or books with dyslexia-friendly 
                    formatting. Include both educational and inspirational titles.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Scholarships</p>
                  <p className="text-sm text-gray-600">
                    Scholarships specifically for students with dyslexia or learning differences. 
                    Include eligibility requirements and application deadlines when known.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Events</p>
                  <p className="text-sm text-gray-600">
                    Conferences, workshops, webinars, or meetups related to dyslexia awareness, education, 
                    or support. Both virtual and in-person events are welcome.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Inspiration</p>
                  <p className="text-sm text-gray-600">
                    Quotes, success stories, or facts about famous people with dyslexia. Share positive 
                    and encouraging content that motivates others.
                  </p>
                </div>
              </div>
            </section>

            {/* Quality Standards */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Quality Standards</h2>
              <div className="bg-purple-50 rounded-lg p-4 space-y-2">
                <p className="flex items-start gap-2">
                  <span className="text-purple-600 mt-0.5">•</span>
                  <span><strong>Be specific:</strong> Include the exact name of the resource and explain what it does</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-purple-600 mt-0.5">•</span>
                  <span><strong>Share your experience:</strong> Tell us why you like it and how it helped you</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-purple-600 mt-0.5">•</span>
                  <span><strong>Provide context:</strong> Mention who would benefit most from this resource</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-purple-600 mt-0.5">•</span>
                  <span><strong>Be honest:</strong> Share both positives and any limitations you noticed</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-purple-600 mt-0.5">•</span>
                  <span><strong>Stay relevant:</strong> Only submit resources directly related to dyslexia support</span>
                </p>
              </div>
            </section>

            {/* Writing Tips */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Writing Tips</h2>
              <div className="space-y-2">
                <p className="leading-relaxed">
                  <strong>Good example:</strong> <span className="text-gray-600">"Voice Dream Reader is a text-to-speech 
                  app that reads books and PDFs aloud. I use it every day for school readings because it helps me 
                  focus better. The natural-sounding voices make it easy to listen for long periods. It's great for 
                  students who struggle with reading speed."</span>
                </p>
                <p className="leading-relaxed mt-4">
                  <strong>Avoid:</strong> <span className="text-gray-600">"Great app!" (too vague) or promotional 
                  language like "This will solve all your problems!"</span>
                </p>
              </div>
            </section>

            {/* What NOT to Submit */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">What NOT to Submit</h2>
              <div className="bg-red-50 rounded-lg p-4 space-y-2">
                <p className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5">✗</span>
                  <span><strong>Unrelated content:</strong> Resources not specifically for dyslexia support</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5">✗</span>
                  <span><strong>Promotional spam:</strong> Multiple submissions of the same resource</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5">✗</span>
                  <span><strong>Misleading information:</strong> False claims about effectiveness or results</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5">✗</span>
                  <span><strong>Harmful content:</strong> Anything offensive, discriminatory, or inappropriate</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5">✗</span>
                  <span><strong>Personal information:</strong> Private contact details, addresses, or sensitive data</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5">✗</span>
                  <span><strong>Duplicate submissions:</strong> Resources that are already listed on our platform</span>
                </p>
              </div>
            </section>

            {/* Review Process */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Review Process</h2>
              <div className="space-y-3">
                <p className="leading-relaxed">
                  All submissions go through a review process before being published to ensure quality and relevance:
                </p>
                <div className="ml-4 space-y-2">
                  <p className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-semibold">1</span>
                    <span>You submit a resource through our form</span>
                  </p>
                  <p className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-semibold">2</span>
                    <span>Our team reviews your submission within 2-5 business days</span>
                  </p>
                  <p className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-semibold">3</span>
                    <span>Approved resources are published on the platform</span>
                  </p>
                  <p className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-semibold">4</span>
                    <span>We may edit your submission for clarity or add additional information</span>
                  </p>
                </div>
              </div>
            </section>

            {/* Character Limit */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Description Guidelines</h2>
              <p className="leading-relaxed mb-3">
                Keep your descriptions concise yet informative:
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <strong>Character limit:</strong> 275 characters maximum
                </p>
                <p className="text-sm text-gray-700 mt-2">
                  <strong>Recommended length:</strong> 150-250 characters for optimal readability
                </p>
                <p className="text-sm text-gray-700 mt-2">
                  Focus on the most important information: what it is, who it's for, and why you recommend it.
                </p>
              </div>
            </section>

            {/* Language and Tone */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Language and Tone</h2>
              <div className="space-y-2">
                <p className="leading-relaxed">
                  <strong>Use person-first language:</strong> Say "people with dyslexia" rather than "dyslexics"
                </p>
                <p className="leading-relaxed">
                  <strong>Be respectful:</strong> Avoid negative stereotypes or assumptions
                </p>
                <p className="leading-relaxed">
                  <strong>Stay positive:</strong> Focus on solutions and empowerment
                </p>
                <p className="leading-relaxed">
                  <strong>Be inclusive:</strong> Remember that dyslexia affects people of all ages and backgrounds
                </p>
                <p className="leading-relaxed">
                  <strong>Keep it clear:</strong> Use simple, straightforward language when possible
                </p>
              </div>
            </section>

            {/* Intellectual Property */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Intellectual Property</h2>
              <p className="leading-relaxed mb-2">
                When submitting resources:
              </p>
              <div className="space-y-2 ml-4">
                <p className="leading-relaxed">
                  • Only submit resources you have personally used or researched
                </p>
                <p className="leading-relaxed">
                  • Don't copy descriptions from other websites - write your own
                </p>
                <p className="leading-relaxed">
                  • Respect trademarks and brand names
                </p>
                <p className="leading-relaxed">
                  • If sharing quotes, attribute them correctly
                </p>
              </div>
            </section>

            {/* Conflicts of Interest */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Conflicts of Interest</h2>
              <p className="leading-relaxed mb-2">
                We value authentic recommendations. If you have any connection to the resource you're submitting, 
                please disclose it:
              </p>
              <div className="bg-yellow-50 rounded-lg p-4 space-y-2 text-sm">
                <p>• You work for or own the company</p>
                <p>• You receive compensation for referrals</p>
                <p>• You're affiliated with the organization</p>
                <p>• You developed or created the resource</p>
              </div>
              <p className="leading-relaxed mt-3">
                Disclosing conflicts of interest doesn't disqualify your submission - it just helps us maintain 
                transparency with our community.
              </p>
            </section>

            {/* Enforcement */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Enforcement</h2>
              <p className="leading-relaxed mb-2">
                Violations of these guidelines may result in:
              </p>
              <div className="space-y-2 ml-4">
                <p className="leading-relaxed">
                  • Rejection of your submission
                </p>
                <p className="leading-relaxed">
                  • Removal of previously approved content
                </p>
                <p className="leading-relaxed">
                  • Temporary or permanent suspension of submission privileges
                </p>
                <p className="leading-relaxed">
                  • Account restrictions for repeated violations
                </p>
              </div>
            </section>

            {/* Questions */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Questions or Concerns?</h2>
              <p className="leading-relaxed">
                If you're unsure whether a resource fits our guidelines or have questions about the submission 
                process, please contact us before submitting. We're here to help you share valuable resources 
                with our community!
              </p>
            </section>

            {/* Thank You */}
            <section className="border-t pt-6">
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 text-center">
                <p className="text-lg font-semibold text-gray-900 mb-2">
                  Thank you for helping build a better resource for the dyslexia community!
                </p>
                <p className="text-gray-600">
                  Your contributions make a real difference in people's lives.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Bottom spacing for mobile */}
      <div className="h-8"></div>
    </div>
  );
}


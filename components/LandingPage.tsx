"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Volume2, ChevronLeft, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { signInWithGoogle } from "@/lib/firebase";
import Image from "next/image";

const testimonials = [
  {
    quote: "I'll use this all the time, 10 out of 10!",
    author: "17-year-old student with dyslexia",
  },
  {
    quote: "This platform has changed how I approach reading!",
    author: "College student with dyslexia",
  },
  {
    quote: "Finally, resources that actually help me!",
    author: "High school student with dyslexia",
  },
];

const inspirationalPeople = [
  {
    id: 1,
    name: "Albert Einstein",
    image: "/dyslexicPersona/albertEinstein.png",
  },
  {
    id: 2,
    name: "Steven Spielberg",
    image: "/dyslexicPersona/stevenSpielberg.png",
  },
  {
    id: 3,
    name: "Richard Branson",
    image: "/dyslexicPersona/richardBranson.png",
  },
];

export function LandingPage() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  return (
    <div className="min-h-screen bg-[#F2F2F5]">
      <Navbar title="Dyslexia.Review" showOnLanding={false} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Hero Section */}
        <section className="space-y-4">
          {/* Logo - Optional, will only show if logo.png exists */}
          <div className="flex justify-start mb-4">
            <div className="relative w-[121px] h-[59px]">
              <Image
                src="/logo.png"
                alt="Dyslexia Review Logo"
                fill
                className="object-contain object-left"
                priority
              />
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl font-medium text-gray-900">
            Dyslexia.Review <span className="text-2xl">⭐</span>
          </h1>
          <p className="text-lg text-gray-700">
            Your one-stop destination for user-rated dyslexia resources!
          </p>
          <div className="flex justify-start gap-4">
            <Link href="/tools?showSignIn=true" prefetch={true}>
              <Button
                className="bg-[#6C32C9] hover:bg-[#5A28A8] text-white px-8 py-6 text-lg"
                style={{ borderRadius: "4px" }}
              >
                Join & Review Now!
              </Button>
            </Link>
            {/* <Button 
              size="icon"
              variant="outline"
              className="h-14 w-14 rounded-full border-2 bg-white"
            >
              <Volume2 className="h-8 w-8" fill="black" stroke="black" />
            </Button> */}
          </div>
        </section>

        {/* Cards Section - Horizontal Scroll */}
        <section className="overflow-x-auto -mx-4 px-4 scrollbar-hide mb-0">
          <div className="flex gap-3 pb-10" style={{ width: "max-content" }}>
            {/* Inspirational Quotes Card */}
            <Link href="/inspiration" prefetch={true}>
              <Card 
                className="p-4 hover:shadow-lg transition-shadow cursor-pointer bg-white w-[200px] h-[146px] flex-shrink-0 border-0 relative overflow-visible"
                style={{ boxShadow: '1.89px 15.56px 23.57px 0px rgba(0, 0, 0, 0.05)' }}
              >
                <h2 className="text-[16px] font-semibold text-gray-900 mb-2">
                  Inspirational
                  <br />
                  Quotes
                </h2>
                <div className="absolute bottom-0 right-0 pb-2 pr-2">
                  <Image
                    src="/landingPage/inspirationalQuotes.png"
                    alt="Inspirational Quotes"
                    width={110}
                    height={82}
                    className="object-contain"
                  />
                </div>
              </Card>
            </Link>

            {/* Helpful Tools Card */}
            <Link href="/tools" prefetch={true}>
              <Card 
                className="p-4 hover:shadow-lg transition-shadow cursor-pointer bg-white w-[200px] h-[146px] flex-shrink-0 border-0 relative overflow-visible"
                style={{ boxShadow: '1.89px 15.56px 23.57px 0px rgba(0, 0, 0, 0.05)' }}
              >
                <h2 className="text-[16px] font-semibold text-gray-900 mb-2">
                  Helpful
                  <br />
                  Tools
                </h2>
                <div className="absolute bottom-0 right-0 pr-2">
                  <Image
                    src="/landingPage/helpfulTools.png"
                    alt="Helpful Tools"
                    width={95}
                    height={71}
                    className="object-contain"
                  />
                </div>
              </Card>
            </Link>

            {/* Scholarship Card */}
            <Link href="/scholarships" prefetch={true}>
              <Card 
                className="p-4 hover:shadow-lg transition-shadow cursor-pointer bg-white w-[200px] h-[146px] flex-shrink-0 border-0 relative overflow-visible"
                style={{ boxShadow: '1.89px 15.56px 23.57px 0px rgba(0, 0, 0, 0.05)' }}
              >
                <h2 className="text-[16px] font-semibold text-gray-900 mb-2">
                  Scholarship
                </h2>
                <div className="absolute bottom-0 right-0 pb-2 pr-2">
                  <Image
                    src="/landingPage/scholarship.png"
                    alt="Scholarship"
                    width={110}
                    height={82}
                    className="object-contain"
                  />
                </div>
              </Card>
            </Link>

            {/* Events Card */}
            <Link href="/events" prefetch={true}>
              <Card 
                className="p-4 hover:shadow-lg transition-shadow cursor-pointer bg-white w-[200px] h-[146px] flex-shrink-0 border-0 relative overflow-visible"
                style={{ boxShadow: '1.89px 15.56px 23.57px 0px rgba(0, 0, 0, 0.05)' }}
              >
                <h2 className="text-[16px] font-semibold text-gray-900 mb-2">
                  Events
                </h2>
                <div className="absolute bottom-0 right-0">
                  <Image
                    src="/landingPage/events.png"
                    alt="Events"
                    width={150}
                    height={112}
                    className="object-contain"
                  />
                </div>
              </Card>
            </Link>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-8">
          <div className="max-w-3xl space-y-2">
            <h3 className="text-[#6C32C9] text-lg">
              Our Mission
            </h3>
            <h2 className="text-[20px] sm:text-4xl font-semibold text-gray-900">
              To Make Dyslexia Resources Universally Accessible
            </h2>
            <p className="text-lg text-gray-700">
              Join a growing community of advocates to discover what works for dyslexia
            </p>
          </div>
        </section>
      </main>

      {/* Gradient Background Section - Full Width */}
      <div
        style={{
          background:
            "linear-gradient(to bottom, rgba(250, 250, 250, 0), rgba(115, 46, 243, 0.1))",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12">
          {/* Participation Section */}
          <section>
            <Card 
              className="p-6 bg-white border-0"
              style={{ boxShadow: '1.89px 15.56px 23.57px 0px rgba(0, 0, 0, 0.05)' }}
            >
              <h2 className="text-[20px] font-semibold text-gray-900">
                Let's discover what works together!
              </h2>
              <p className="text-gray-700 max-w-2xl">
                Are you diagnosed with dyslexia? We're creating an easy-to-use
                platform for people with dyslexia. We'd love your feedback!😊
              </p>
              <a
                href="https://docs.google.com/forms/d/1WPA6N8WAvDolIDmJ4p01VNVz-Eij2IqfkI117fhfXx8/edit"
                className="text-[#6C32C9] hover:text-[#5A28A8] text-lg font-medium underline transition-colors"
              >
                Participation Form
              </a>
            </Card>
          </section>

          {/* Testimonial Section */}
          <section className="py-8">
            <div className="flex items-center justify-between gap-4">
              <button
                onClick={prevTestimonial}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-6 w-6 text-gray-700" />
              </button>

              <div className="text-center flex-1">
                <p className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                  "{testimonials[currentTestimonial].quote}"
                </p>
                <p className="text-gray-700">
                  {testimonials[currentTestimonial].author}
                </p>
              </div>

              <button
                onClick={nextTestimonial}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-6 w-6 text-gray-700" />
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="relative w-[60px] h-16">
              <Image
                src="/logo.png"
                alt="Dyslexia Review Logo"
                fill
                className="object-contain object-left"
              />
            </div>
            <span className="text-xl font-medium text-gray-900">
              Dyslexia.Review
            </span>
          </div>

          {/* Footer Links */}
          <nav className="space-y-3">
            <button
              onClick={signInWithGoogle}
              className="block text-gray-700 hover:text-purple-600 transition-colors"
            >
              Sign in or Join
            </button>
            <Link
              href="/contact"
              className="block text-gray-700 hover:text-purple-600 transition-colors"
            >
              Contact
            </Link>
            <Link
              href="/accessibility"
              className="block text-gray-700 hover:text-purple-600 transition-colors"
            >
              Accessibility
            </Link>
            <Link
              href="/terms"
              className="block text-gray-700 hover:text-purple-600 transition-colors"
            >
              Terms
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

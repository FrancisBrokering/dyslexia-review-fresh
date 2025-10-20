"use client";

import { Button } from "@/components/ui/button";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SuccessModal({ isOpen, onClose }: SuccessModalProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Blurred Backdrop */}
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[120]" />
      
      {/* Modal */}
      <div className="fixed inset-0 z-[121] flex items-start justify-center pt-20 px-4">
        <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 animate-fade-in">
          <div className="space-y-4">
            {/* Success Icon and Title */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Submitted!
              </h3>
            </div>

            {/* Message */}
            <div>
              <p className="text-base text-gray-600">
                Thank you for submitting your dyslexia resource! Your submission will go through a moderation process before published.
              </p>
            </div>

            {/* Okay Button */}
            <div className="flex justify-end">
              <Button
                onClick={onClose}
                className="px-8 h-12 text-base font-semibold rounded-full bg-black text-white hover:bg-gray-800"
              >
                Okay
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}


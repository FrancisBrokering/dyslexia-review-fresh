"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { X, BookOpen, GraduationCap, CalendarDays, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PiPersonArmsSpread } from "react-icons/pi";
import { HiOutlineLightBulb } from "react-icons/hi";

interface ResourceFormData {
  category: string;
  resourceName: string;
  description: string;
}

interface AddResourceSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ResourceFormData) => void;
}

export function AddResourceSheet({ isOpen, onClose, onSubmit }: AddResourceSheetProps) {
  const [category, setCategory] = useState("");
  const [resourceName, setResourceName] = useState("");
  const [description, setDescription] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const categories = [
    { value: "tool", label: "Tool", icon: PiPersonArmsSpread },
    { value: "scholarship", label: "Scholarship", icon: GraduationCap },
    { value: "event", label: "Event", icon: CalendarDays },
    { value: "book", label: "Book", icon: BookOpen },
    { value: "inspiration", label: "Inspiration", icon: HiOutlineLightBulb }
  ];

  const selectedCategory = categories.find(cat => cat.value === category);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
      }
    };

    if (isCategoryOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCategoryOpen]);

  const maxCharacters = 275;
  const charactersLeft = maxCharacters - description.length;

  const handleSubmit = () => {
    if (category && resourceName.trim() && description.trim() && acceptedTerms) {
      onSubmit({
        category,
        resourceName,
        description
      });
      // Reset form
      setCategory("");
      setResourceName("");
      setDescription("");
      setAcceptedTerms(false);
    }
  };

  const isFormValid = category && resourceName.trim() && description.trim() && acceptedTerms;

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-[110] transition-opacity"
        onClick={onClose}
      />
      
      {/* Bottom Sheet */}
      <div className="fixed inset-x-0 top-0 bottom-0 bg-[#F2F2F5] z-[111] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="bg-white pt-[max(1rem,env(safe-area-inset-top))] border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center justify-between px-4 h-[58px]">
            <h2 className="text-lg font-semibold text-gray-900">Add Resource</h2>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10"
              onClick={onClose}
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto px-4 py-6 bg-[#F2F2F5]">
          <div className="max-w-2xl mx-auto space-y-6">
            <p className="text-base font-medium text-gray-900">
              Submit your dyslexia resource you love!
            </p>

            {/* Category Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent flex items-center justify-between"
                style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
              >
                <div className="flex items-center gap-3">
                  {selectedCategory ? (
                    <>
                      <selectedCategory.icon className="h-5 w-5 text-gray-600" />
                      <span>{selectedCategory.label}</span>
                    </>
                  ) : (
                    <span className="text-gray-400">Select Category</span>
                  )}
                </div>
                <ChevronDown className={`h-5 w-5 text-gray-600 transition-transform ${isCategoryOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isCategoryOpen && (
                <div className="absolute z-10 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-lg overflow-hidden">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => {
                          setCategory(cat.value);
                          setIsCategoryOpen(false);
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center gap-3"
                      >
                        <Icon className="h-5 w-5 text-gray-600" />
                        <span className="text-gray-900">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Resource Name Input */}
            <div>
              <input
                type="text"
                placeholder={`${category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Resource'} name`}
                value={resourceName}
                onChange={(e) => setResourceName(e.target.value)}
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent placeholder:text-gray-400"
                style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
              />
            </div>

            {/* Description Textarea */}
            <div className="relative">
              <textarea
                placeholder={`Share why you like this ${category || 'resource'}...`}
                value={description}
                onChange={(e) => {
                  if (e.target.value.length <= maxCharacters) {
                    setDescription(e.target.value);
                  }
                }}
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent placeholder:text-gray-400 resize-none"
                style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}
                rows={6}
                maxLength={maxCharacters}
              />
              <div className="flex justify-end mt-2">
                <span className="text-sm text-gray-500">
                  {charactersLeft} characters left
                </span>
              </div>
            </div>

            {/* Guidelines Link */}
            <div className="text-sm text-gray-600">
              Please read our{" "}
              <Link href="/guidelines" target="_blank" className="underline font-medium text-gray-900 hover:text-purple-600">
                guidelines
              </Link>{" "}
              for posting.
            </div>

            {/* Terms and Conditions Checkbox */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="terms"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="h-5 w-5 rounded border-gray-300 text-black focus:ring-black cursor-pointer flex-shrink-0"
              />
              <label htmlFor="terms" className="text-sm text-gray-700 cursor-pointer">
                I have read and accepted the{" "}
                <Link href="/terms" target="_blank" className="underline font-medium text-gray-900 hover:text-purple-600">
                  terms and conditions
                </Link>
              </label>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={!isFormValid}
                className="px-8 py-3 text-base font-semibold rounded-full bg-black text-white hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}


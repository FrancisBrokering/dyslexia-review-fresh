"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AddInspirationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { type: string; name?: string; quote?: string; content?: string; source?: string }) => void;
}

export function AddInspirationModal({ isOpen, onClose, onSubmit }: AddInspirationModalProps) {
  const [type, setType] = useState<string>("Quote");
  const [name, setName] = useState("");
  const [quote, setQuote] = useState("");
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");

  const types = ["Quote", "Fun Fact"];

  const handleSubmit = () => {
    if (type === "Quote" && name.trim() && quote.trim()) {
      onSubmit({ type, name, quote });
      resetForm();
    } else if (type === "Fun Fact" && content.trim() && source.trim()) {
      onSubmit({ type, content, source });
      resetForm();
    }
  };

  const resetForm = () => {
    setName("");
    setQuote("");
    setContent("");
    setSource("");
    setType("Quote");
  };

  const isValid = () => {
    if (type === "Quote") {
      return name.trim() && quote.trim();
    } else {
      return content.trim() && source.trim();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-20">
      <div className="bg-white rounded-2xl w-full max-w-[600px] mx-4 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full h-8 w-8"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
          <h2 className="text-lg font-semibold text-gray-900">Add Inspiration</h2>
          <Button
            className="rounded-full px-6 h-9 font-semibold"
            onClick={handleSubmit}
            disabled={!isValid()}
          >
            Post
          </Button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Type Selection */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Type
            </label>
            <div className="flex flex-wrap gap-2">
              {types.map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    type === t
                      ? "bg-black text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Fields Based on Type */}
          {type === "Quote" ? (
            <>
              {/* Person Name Input */}
              <div>
                <input
                  type="text"
                  placeholder="Person's name (e.g., Albert Einstein)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xl border-none outline-none placeholder:text-gray-400"
                  maxLength={100}
                />
              </div>

              {/* Quote Textarea */}
              <div>
                <textarea
                  placeholder="Enter the inspirational quote..."
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  className="w-full text-base border-none outline-none placeholder:text-gray-400 resize-none"
                  rows={6}
                  maxLength={500}
                />
                <div className="text-right text-sm text-gray-400">
                  {quote.length}/500
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Fun Fact Content Textarea */}
              <div>
                <textarea
                  placeholder="Enter an interesting fun fact about dyslexia..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full text-base border-none outline-none placeholder:text-gray-400 resize-none"
                  rows={6}
                  maxLength={500}
                />
                <div className="text-right text-sm text-gray-400">
                  {content.length}/500
                </div>
              </div>

              {/* Source Input */}
              <div>
                <input
                  type="text"
                  placeholder="Source (e.g., British Dyslexia Association)"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full text-lg border-none outline-none placeholder:text-gray-400"
                  maxLength={200}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}


"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AddToolModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (toolData: { title: string; description: string; category: string }) => void;
}

export function AddToolModal({ isOpen, onClose, onSubmit }: AddToolModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("Text to Speech");

  const categories = ["Text to Speech", "Speech to Text", "Writing Assistant"];

  const handleSubmit = () => {
    if (title.trim() && description.trim()) {
      onSubmit({ title, description, category });
      // Reset form
      setTitle("");
      setDescription("");
      setCategory("Text to Speech");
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
          <h2 className="text-lg font-semibold text-gray-900">Add Tool</h2>
          <Button
            className="rounded-full px-6 h-9 font-semibold"
            onClick={handleSubmit}
            disabled={!title.trim() || !description.trim()}
          >
            Post
          </Button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Tool Name Input */}
          <div>
            <input
              type="text"
              placeholder="Tool name"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xl border-none outline-none placeholder:text-gray-400"
              maxLength={100}
            />
          </div>

          {/* Category Selection */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    category === cat
                      ? "bg-black text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Description Textarea */}
          <div>
            <textarea
              placeholder="What makes this tool helpful?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-base border-none outline-none placeholder:text-gray-400 resize-none"
              rows={6}
              maxLength={500}
            />
            <div className="text-right text-sm text-gray-400">
              {description.length}/500
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


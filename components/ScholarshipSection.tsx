"use client";

import { MapPin, ExternalLink, Heart, MessageCircle, Bookmark, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { User } from "firebase/auth";
import { useUserInteractions } from "@/lib/hooks/useUserInteractions";

interface ScholarshipCardProps {
  id: string;
  name: string;
  logo: string;
  description: string;
  websiteUrl: string;
  location: string;
  likes: number;
  comments: number;
}

interface ScholarshipSectionProps {
  scholarships: ScholarshipCardProps[];
  onScholarshipClick?: (scholarship: ScholarshipCardProps) => void;
  currentUser?: User | null;
  onSignInRequired?: () => void;
}

export function ScholarshipSection({ scholarships, onScholarshipClick, currentUser, onSignInRequired }: ScholarshipSectionProps) {
  const { interactions, toggleLike, toggleBookmark } = useUserInteractions(
    currentUser || null, 
    'scholarship', 
    scholarships.map(scholarship => scholarship.id)
  );

  const handleWebsiteClick = (e: React.MouseEvent, url: string) => {
    e.stopPropagation();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleScholarshipClick = (scholarship: ScholarshipCardProps) => {
    if (onScholarshipClick) {
      onScholarshipClick(scholarship);
    }
  };

  const handleLikeClick = async (e: React.MouseEvent, scholarshipId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await toggleLike(scholarshipId);
  };

  const handleBookmarkClick = async (e: React.MouseEvent, scholarshipId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await toggleBookmark(scholarshipId);
  };

  const handleShareClick = async (e: React.MouseEvent, scholarship: ScholarshipCardProps) => {
    e.stopPropagation();
    
    const shareData = {
      title: scholarship.name,
      text: scholarship.description,
      url: scholarship.websiteUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(scholarship.websiteUrl);
        alert('Link copied to clipboard!');
      }
    } catch (err: any) {
      // Ignore if user cancelled the share dialog
      if (err.name !== 'AbortError') {
        console.error('Error sharing:', err);
      }
    }
  };

  return (
    <div className="mb-6">
      {/* Location Header */}
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="h-5 w-5 text-gray-600" />
        <span className="text-base font-medium text-gray-900">USA</span>
      </div>

      {/* Scholarship Cards */}
      <div className="space-y-4">
        {scholarships.map((scholarship) => (
          <div
            key={scholarship.id}
            className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleScholarshipClick(scholarship)}
          >
            {/* Scholarship Header */}
            <div className="flex items-start gap-3 mb-3">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden bg-white p-1">
                <img
                  src={scholarship.logo}
                  alt={`${scholarship.name} logo`}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    // Fallback to a default icon if image fails to load
                    e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234F46E5"><rect width="24" height="24" fill="%234F46E5"/><text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-family="Arial">S</text></svg>';
                  }}
                />
              </div>
              <h3 className="flex-1 text-base font-semibold text-gray-900 leading-snug">
                {scholarship.name}
              </h3>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              {scholarship.description}
            </p>

            {/* Action Buttons */}
            <div className="flex gap-2 mb-3">
              {/* Like Button */}
              <Button
                variant="ghost"
                size="sm"
                className={`flex-1 h-9 gap-2 text-gray-600 hover:text-gray-800 ${interactions.processingLikes.has(scholarship.id) ? "opacity-50" : ""}`}
                onClick={(e) => handleLikeClick(e, scholarship.id)}
                disabled={interactions.processingLikes.has(scholarship.id)}
              >
                <Heart className={`h-4 w-4 ${
                  interactions.likes.has(scholarship.id) 
                    ? "fill-red-500 text-red-500" 
                    : "text-gray-600"
                }`} />
                <span className="text-sm">{scholarship.likes + (interactions.likes.has(scholarship.id) ? 1 : 0)}</span>
              </Button>

              {/* Comment Button */}
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 h-9 gap-2 text-gray-600 hover:text-gray-800"
                onClick={(e) => {
                  e.stopPropagation();
                  handleScholarshipClick(scholarship);
                }}
              >
                <MessageCircle className="h-4 w-4 text-gray-600" />
                <span className="text-sm">{scholarship.comments}</span>
              </Button>

              {/* Bookmark Button */}
              <Button
                variant="ghost"
                size="sm"
                className={`flex-1 h-9 gap-2 text-gray-600 hover:text-gray-800 ${interactions.processingBookmarks.has(scholarship.id) ? "opacity-50" : ""}`}
                onClick={(e) => handleBookmarkClick(e, scholarship.id)}
                disabled={interactions.processingBookmarks.has(scholarship.id)}
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    interactions.bookmarks.has(scholarship.id) 
                      ? "fill-yellow-500 text-yellow-500" 
                      : "text-gray-600"
                  }`}
                />
                <span className="text-sm">Save</span>
              </Button>
            </div>

            {/* Share and Website Buttons */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 gap-2 bg-white hover:bg-gray-50"
                onClick={(e) => handleShareClick(e, scholarship)}
              >
                <Share className="h-4 w-4" />
                <span>Share</span>
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2 bg-white hover:bg-gray-50"
                onClick={(e) => handleWebsiteClick(e, scholarship.websiteUrl)}
              >
                <ExternalLink className="h-4 w-4" />
                <span>Website</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


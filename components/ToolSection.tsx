"use client";

import { ChevronRight, Heart, MessageCircle, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { User } from "firebase/auth";
import { useUserInteractions } from "@/lib/hooks/useUserInteractions";

interface Tool {
  id: string;
  title: string;
  icon: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
  description?: string;
  source?: string;
}

interface ToolSectionProps {
  title: string;
  tools: Tool[];
  onViewAll: () => void;
  onToolClick: (tool: Tool) => void;
  currentUser?: User | null;
  onSignInRequired?: () => void;
}

export function ToolSection({ title, tools, onViewAll, onToolClick, currentUser, onSignInRequired }: ToolSectionProps) {
  const { interactions, toggleLike, toggleBookmark } = useUserInteractions(
    currentUser || null, 
    'tool', 
    tools.map(tool => tool.id)
  );

  const handleLikeClick = async (e: React.MouseEvent, toolId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await toggleLike(toolId);
  };

  const handleBookmarkClick = async (e: React.MouseEvent, toolId: string) => {
    e.stopPropagation();
    if (!currentUser) {
      onSignInRequired?.();
      return;
    }
    await toggleBookmark(toolId);
  };

  return (
    <div className="mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        <Button
          variant="ghost"
          className="flex items-center gap-1 text-gray-600 hover:text-gray-900 !pr-0"
          onClick={onViewAll}
        >
          <span className="text-sm">{tools.length}</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Tool Cards - Two Rows with Horizontal Scroll */}
      <div className="-mx-4 overflow-x-auto scrollbar-hide">
        <div className="grid grid-rows-2 grid-flow-col gap-2 pb-2 px-4">
          {tools.map((tool) => (
            <div
              key={tool.id}
              className="flex-shrink-0 w-[300px] bg-white rounded-xl p-4 border border-gray-100 cursor-pointer"
              onClick={() => onToolClick(tool)}
            >
              <div className="flex gap-3 items-center">
                {/* Tool Icon */}
                <div className="flex-shrink-0 w-16 rounded-xl flex items-center justify-center aspect-square self-stretch overflow-hidden border border-gray-200">
                  <img 
                    src={tool.icon} 
                    alt={`${tool.title} logo`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to a default icon if image fails to load
                      e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234F46E5"><rect width="24" height="24" fill="%234F46E5"/><path d="M12 7v10M7 12h10" stroke="white" stroke-width="2"/></svg>';
                    }}
                  />
                </div>

                {/* Tool Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  {/* Tool Title */}
                  <h3 className="text-base font-medium text-gray-900 mb-2 truncate">
                    {tool.title}
                  </h3>

                  {/* Action Buttons */}
                  <div className="flex gap-1">
                    {/* Like Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 w-[50px] gap-1 text-gray-600 hover:text-gray-800 ${interactions.processingLikes.has(tool.id) ? "opacity-50" : ""}`}
                      onClick={(e) => handleLikeClick(e, tool.id)}
                      disabled={interactions.processingLikes.has(tool.id)}
                    >
                      <Heart className={`h-4 w-4 ${
                        interactions.likes.has(tool.id) 
                          ? "fill-red-500 text-red-500" 
                          : "text-gray-600"
                      }`} />
                      <span className="text-xs">{tool.likes + (interactions.likes.has(tool.id) ? 1 : 0)}</span>
                    </Button>

                    {/* Comment Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-[50px] gap-1 text-gray-600 hover:text-gray-800"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToolClick(tool); // Navigate to detail view for comments
                      }}
                    >
                      <MessageCircle className="h-4 w-4 text-gray-600" />
                      <span className="text-xs">{tool.comments}</span>
                    </Button>

                    {/* Bookmark Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 w-[32px] text-gray-600 hover:text-gray-800 ${interactions.processingBookmarks.has(tool.id) ? "opacity-50" : ""}`}
                      onClick={(e) => handleBookmarkClick(e, tool.id)}
                      disabled={interactions.processingBookmarks.has(tool.id)}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          interactions.bookmarks.has(tool.id) 
                            ? "fill-yellow-500 text-yellow-500" 
                            : "text-gray-600"
                        }`}
                      />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


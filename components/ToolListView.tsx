"use client";

import { ChevronLeft, Heart, MessageCircle, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";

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

interface ToolListViewProps {
  title: string;
  tools: Tool[];
  onBack: () => void;
  onToolClick: (tool: Tool) => void;
}

export function ToolListView({ title, tools, onBack, onToolClick }: ToolListViewProps) {
  return (
    <div className="min-h-screen bg-[#F3F4F7]">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="flex items-center gap-3 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={onBack}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-[22px] font-semibold text-gray-900">{title}</h1>
        </div>
      </div>

      {/* Tool List */}
      <div className="p-4">
        <div className="flex flex-col gap-3">
          {tools.map((tool) => (
            <div
              key={tool.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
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
                      className="h-8 w-[50px] gap-1 text-gray-600 hover:text-gray-800"
                    >
                      <Heart className="h-4 w-4 text-gray-600" />
                      <span className="text-xs">{tool.likes}</span>
                    </Button>

                    {/* Comment Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-[50px] gap-1 text-gray-600 hover:text-gray-800"
                    >
                      <MessageCircle className="h-4 w-4 text-gray-600" />
                      <span className="text-xs">{tool.comments}</span>
                    </Button>

                    {/* Bookmark Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-[32px] text-gray-600 hover:text-gray-800"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          tool.isBookmarked ? "fill-yellow-500 text-yellow-500" : "text-gray-600"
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


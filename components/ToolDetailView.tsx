"use client";

import { ChevronLeft, Heart, MessageCircle, Bookmark, Send, Trash2, ExternalLink, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { useUserInteractions } from "@/lib/hooks/useUserInteractions";
import { getCommentsForDisplay } from "@/lib/firestore-helpers";
import { addComment, deleteComment, toggleCommentLike } from "@/lib/cloud-functions";

interface Tool {
  id: string;
  title: string;
  icon: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
  description?: string;
  source?: string;
  websiteUrl?: string;
}

interface Comment {
  id: string;
  author: {
    name: string;
    avatar: string;
  };
  content: string;
  timestamp: string;
  likes: number;
}

interface ToolDetailViewProps {
  tool: Tool;
  onBack: () => void;
  currentUser?: User | null;
  onSignIn?: () => void;
}

// This will be replaced with real data from Firestore

export function ToolDetailView({ tool, onBack, currentUser, onSignIn }: ToolDetailViewProps) {
  const [commentText, setCommentText] = useState("");
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [postingComment, setPostingComment] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { interactions, toggleLike, toggleBookmark } = useUserInteractions(
    currentUser || null, 
    'tool', 
    [tool.id]
  );

  const isLiked = interactions.likes.has(tool.id);
  const isBookmarked = interactions.bookmarks.has(tool.id);

  // Load comments when component mounts or tool changes
  useEffect(() => {
    loadComments();
  }, [tool.id]);

  const loadComments = async () => {
    try {
      setLoadingComments(true);
      const commentsData = await getCommentsForDisplay('tool', tool.id);
      // Set canDelete flag based on current user
      const commentsWithPermissions = commentsData.map(comment => ({
        ...comment,
        canDelete: currentUser && (
          comment.authorId === currentUser.uid || 
          // Add admin check here if needed
          false
        )
      }));
      setComments(commentsWithPermissions);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handlePostComment = async () => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }

    if (!commentText.trim()) {
      return;
    }

    try {
      setPostingComment(true);
      const result = await addComment('tool', tool.id, commentText.trim());
      
      if (result.success) {
        setCommentText("");
        // Reload comments to show the new comment
        await loadComments();
      } else {
        console.error('Failed to post comment:', result.message);
      }
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setPostingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      setDeletingCommentId(commentId);
      const result = await deleteComment(commentId);
      if (result.success) {
        // Remove the comment from the local state
        setComments(comments.filter(c => c.id !== commentId));
        setConfirmDeleteId(null);
      } else {
        console.error('Failed to delete comment:', result.message);
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
    } finally {
      setDeletingCommentId(null);
    }
  };

  const handleDeleteClick = (commentId: string) => {
    setConfirmDeleteId(commentId);
  };

  const handleCancelDelete = () => {
    setConfirmDeleteId(null);
  };

  const handleLikeComment = async (commentId: string) => {
    try {
      const result = await toggleCommentLike(commentId);
      if (result.success) {
        // Update the comment likes in local state
        setComments(comments.map(comment => 
          comment.id === commentId 
            ? { 
                ...comment, 
                likes: result.action === 'liked' 
                  ? comment.likes + 1 
                  : comment.likes - 1 
              }
            : comment
        ));
      }
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  };

  const handleLikeClick = async () => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }
    await toggleLike(tool.id);
  };

  const handleBookmarkClick = async () => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }
    await toggleBookmark(tool.id);
  };

  const handleWebsiteClick = () => {
    if (tool.websiteUrl) {
      window.open(tool.websiteUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleShareClick = async () => {
    const toolDetailUrl = `${window.location.origin}/tools/${tool.id}`;
    const shareData = {
      title: tool.title,
      text: tool.description || "Check out this helpful tool for dyslexia",
      url: toolDetailUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(toolDetailUrl);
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
    <div className="h-full bg-[#F3F4F7] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b flex-shrink-0">
        <div className="flex items-center gap-3 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={onBack}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-[22px] font-semibold text-gray-900">Tool Details</h1>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {/* Tool Information Card */}
        <div className="p-4">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            {/* Tool Header */}
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-shrink-0 w-[50px] h-[50px] rounded-lg flex items-center justify-center overflow-hidden border border-gray-200">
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
              <h2 className="text-[20px] font-medium">
                {tool.title}
              </h2>
            </div>

            {/* Tool Description */}
            <p className="text-base leading-relaxed mb-2">
              {tool.description || "A powerful tool designed to help individuals with dyslexia read and comprehend text more effectively. Features natural-sounding voices and customizable reading speeds."}
            </p>

            {/* Source Link */}
            {tool.source && (
              <p className="text-sm text-gray-500 mb-4">
                Source: <a 
                  href={tool.source} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="underline hover:text-gray-700"
                >
                  {tool.source.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0].replace(/\.com$/i, '')}
                </a>
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 w-full items-start mb-3">
              <Button
                variant="ghost"
                className="flex-1 h-10 gap-2 text-gray-600 hover:text-gray-800"
                onClick={handleLikeClick}
              >
                <Heart className={`h-5 w-5 ${
                  isLiked ? "fill-red-500 text-red-500" : "text-gray-600"
                }`} />
                <span className="font-medium min-w-[30px] text-center">{tool.likes + (isLiked ? 1 : 0)}</span>
              </Button>

              <Button
                variant="ghost"
                className="flex-1 h-10 gap-2 text-gray-600 hover:text-gray-800"
              >
                <MessageCircle className="h-5 w-5 text-gray-600" />
                <span className="font-medium min-w-[30px] text-center">{tool.comments}</span>
              </Button>

              <Button
                variant="ghost"
                className="flex-1 h-10 gap-2 text-gray-600 hover:text-gray-800"
                onClick={handleBookmarkClick}
              >
                <Bookmark
                  className={`h-5 w-5 ${
                    isBookmarked ? "fill-yellow-500 text-yellow-500" : "text-gray-600"
                  }`}
                />
                <span className="font-medium">Save</span>
              </Button>
            </div>

            {/* Website and Share Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 gap-2 bg-white hover:bg-gray-50"
                onClick={handleShareClick}
              >
                <Share className="h-4 w-4" />
                <span>Share</span>
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2 bg-white hover:bg-gray-50"
                onClick={handleWebsiteClick}
                disabled={!tool.websiteUrl}
              >
                <ExternalLink className="h-4 w-4" />
                <span>Website</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Add Comment Section */}
        <div className="px-4 pb-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 relative">
            <div className="flex gap-3">
              <Avatar className="h-10 w-10 flex-shrink-0">
                <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <textarea
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full resize-none border-0 focus:outline-none focus:ring-0 text-base placeholder:text-gray-400 bg-transparent"
                  rows={2}
                />
                <div className="flex justify-end mt-2">
                  <Button
                    size="sm"
                    className="gap-2"
                    disabled={!commentText.trim() || postingComment}
                    onClick={handlePostComment}
                  >
                    <Send className="h-4 w-4" />
                    {postingComment ? 'Posting...' : 'Post'}
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Sign-in prompt modal */}
            {showSignInPrompt && (
              <>
                <div 
                  className="fixed inset-0 bg-black/50 z-50"
                  onClick={() => setShowSignInPrompt(false)}
                />
                <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-6 shadow-xl border border-gray-200 z-50 max-w-sm w-[90%]">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Sign in required
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    You need to create an account to post comments and join the conversation.
                  </p>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setShowSignInPrompt(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => {
                        setShowSignInPrompt(false);
                        onSignIn?.();
                      }}
                    >
                      Sign In
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Comments Section */}
        <div className="px-4 pb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Comments ({tool.comments})
          </h3>
          
          {loadingComments ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading comments...</p>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-base">No comments yet</p>
              <p className="text-gray-400 text-sm">Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div className="space-y-3 relative">
              {comments.map((comment, index) => (
                <div
                  key={comment.id}
                  className={`bg-white rounded-xl p-4 shadow-sm border border-gray-100 ${
                    !currentUser && index > 0 ? 'blur-sm pointer-events-none' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    <Avatar className="h-10 w-10 flex-shrink-0">
                      <AvatarImage src={comment.author.avatar} />
                      <AvatarFallback>
                        {comment.author.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">
                            {comment.author.name}
                          </span>
                          <span className="text-gray-400 text-sm">·</span>
                          <span className="text-gray-500 text-sm">
                            {comment.timestamp}
                          </span>
                        </div>
                        {comment.canDelete && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50 ml-auto"
                            onClick={() => handleDeleteClick(comment.id)}
                            disabled={deletingCommentId === comment.id}
                          >
                            {deletingCommentId === comment.id ? (
                              <div className="animate-spin rounded-full h-3 w-3 border border-gray-400 border-t-transparent" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                          </Button>
                        )}
                      </div>
                      <p className="text-gray-800 text-base mb-3 leading-relaxed">
                        {comment.content}
                      </p>
                      <div className="flex gap-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 gap-1.5 text-gray-600 hover:text-red-500 hover:bg-red-50"
                          onClick={() => handleLikeComment(comment.id)}
                          disabled={!currentUser}
                        >
                          <Heart className="h-4 w-4" />
                          <span className="text-xs">{comment.likes}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 gap-1.5 text-gray-600 hover:text-blue-500 hover:bg-blue-50"
                          disabled
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span className="text-xs">Reply</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Sign-in prompt overlay for non-signed-in users */}
              {!currentUser && comments.length > 1 && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#F3F4F7] via-[#F3F4F7]/90 to-transparent pt-24 pb-6 flex flex-col items-center justify-end">
                  <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 text-center max-w-sm mx-4">
                    <p className="text-gray-900 font-semibold mb-2">
                      Create an account to see more
                    </p>
                    <p className="text-gray-600 text-sm mb-4">
                      Sign in to view all comments and join the conversation
                    </p>
                    <Button
                      onClick={onSignIn}
                      className="w-full"
                    >
                      Sign In with Google
                    </Button>
                  </div>
                </div>
              )}
              
              {/* Delete confirmation modal */}
              {confirmDeleteId && (
                <>
                  <div 
                    className="fixed inset-0 bg-black/50 z-50"
                    onClick={handleCancelDelete}
                  />
                  <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-6 shadow-xl border border-gray-200 z-50 max-w-sm w-[90%]">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Delete Comment
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      Are you sure you want to delete this comment? This action cannot be undone.
                    </p>
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={handleCancelDelete}
                        disabled={deletingCommentId === confirmDeleteId}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={() => handleDeleteComment(confirmDeleteId)}
                        disabled={deletingCommentId === confirmDeleteId}
                      >
                        {deletingCommentId === confirmDeleteId ? 'Deleting...' : 'Delete'}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


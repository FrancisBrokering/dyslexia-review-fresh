"use client";

import { ChevronLeft, Heart, MessageCircle, Bookmark, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { useUserInteractions } from "@/lib/hooks/useUserInteractions";
import { getCommentsForDisplay } from "@/lib/firestore-helpers";
import { addComment, deleteComment, toggleCommentLike } from "@/lib/cloud-functions";

interface Quote {
  id: string;
  name: string;
  quote: string;
  imageUrl: string;
  source?: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
}

interface FunFact {
  id: string;
  content: string;
  source: string;
  sourceUrl?: string;
  imageUrl?: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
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

interface InspirationDetailViewProps {
  item: Quote | FunFact;
  type: "quote" | "fact";
  onBack: () => void;
  currentUser?: User | null;
  onSignIn?: () => void;
}

// This will be replaced with real data from Firestore

export function InspirationDetailView({ item, type, onBack, currentUser, onSignIn }: InspirationDetailViewProps) {
  const [commentText, setCommentText] = useState("");
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [postingComment, setPostingComment] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const itemType = type === "quote" ? "quote" : "funFact";

  // Helper function to extract domain from URL
  const extractDomain = (url: string): string => {
    try {
      // Remove protocol (http://, https://)
      let domain = url.replace(/^https?:\/\//, '');
      // Remove www.
      domain = domain.replace(/^www\./, '');
      // Remove path and query string
      domain = domain.split('/')[0];
      // Remove common TLDs (.com, .org, .net, etc.)
      domain = domain.replace(/\.(com|org|net|edu|gov|io|co|uk|us|ca|au|de|fr|jp|cn|in|br|ru|kr|nl|se|no|dk|fi|pl|it|es|ch|at|be|cz|gr|pt|nz|za|ie|sg|hk|tw|th|vn|ph|my|id|tr|mx|ar|cl|pe|co\.uk|co\.za|com\.au|com\.br|co\.in|co\.jp|co\.kr|co\.nz|com\.mx|com\.ar|com\.tr)$/i, '');
      return domain;
    } catch (error) {
      return url;
    }
  };
  
  const { interactions, toggleLike, toggleBookmark } = useUserInteractions(
    currentUser || null, 
    itemType, 
    [item.id]
  );

  const isLiked = interactions.likes.has(item.id);
  const isBookmarked = interactions.bookmarks.has(item.id);

  // Load comments when component mounts or item changes
  useEffect(() => {
    loadComments();
  }, [item.id]);

  const loadComments = async () => {
    try {
      setLoadingComments(true);
      const commentsData = await getCommentsForDisplay(itemType, item.id);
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
      const result = await addComment(itemType, item.id, commentText.trim());
      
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
    await toggleLike(item.id);
  };

  const handleBookmarkClick = async () => {
    if (!currentUser) {
      setShowSignInPrompt(true);
      return;
    }
    await toggleBookmark(item.id);
  };

  const isQuote = (item: Quote | FunFact): item is Quote => type === "quote";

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
          <h1 className="text-[22px] font-semibold text-gray-900">
            {type === "quote" ? "Quote" : "Fun Fact"}
          </h1>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {/* Content Card */}
        <div className="p-4">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            {isQuote(item) ? (
              // Quote Display
              <>
                <div className="flex gap-4 mb-4">
                  <div className="flex-shrink-0 w-20 h-20 rounded-[12px] overflow-hidden">
                    {item.imageUrl.startsWith('/dyslexicPersona/') ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 rounded-[12px] flex items-center justify-center text-4xl text-white font-bold">
                        {item.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {item.name}
                    </h2>
                  </div>
                </div>
                <p className="text-gray-800 text-lg leading-relaxed mb-2">
                  "{item.quote}"
                </p>
                {item.source && (
                  <a
                    href={item.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-500 underline hover:text-gray-700 inline-block mb-4"
                  >
                    Source: {extractDomain(item.source)}
                  </a>
                )}
              </>
            ) : (
              // Fun Fact Display
              <>
                {/* HStack: Image + Content */}
                <div className="flex gap-4 mb-4">
                  {/* Image */}
                  {item.imageUrl && (
                    <div className="flex-shrink-0">
                      <img
                        src={item.imageUrl}
                        alt="Fun Fact"
                        width={120}
                        height={120}
                        className="rounded-lg object-cover"
                      />
                    </div>
                  )}
                  
                  {/* VStack: Content + Source */}
                  <div className="flex-1 flex flex-col justify-center gap-3">
                    {/* Fun Fact Content */}
                    <p className="text-gray-800 text-lg leading-relaxed">
                      {item.content}
                    </p>

                    {/* Source URL - domain only as clickable link */}
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-gray-500 underline hover:text-gray-700"
                      >
                        {extractDomain(item.sourceUrl)}
                      </a>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 mt-4">
              <Button
                variant="ghost"
                className="flex-1 h-10 gap-2 text-gray-600"
                onClick={handleLikeClick}
              >
                <Heart className={`h-5 w-5 ${
                  isLiked ? "fill-red-500 text-red-500" : "text-gray-600"
                }`} />
                <span className="font-medium">{item.likes + (isLiked ? 1 : 0)}</span>
              </Button>

              <Button
                variant="ghost"
                className="flex-1 h-10 gap-2 text-gray-600"
              >
                <MessageCircle className="h-5 w-5" />
                <span className="font-medium">{item.comments}</span>
              </Button>

              <Button
                variant="ghost"
                className="flex-1 h-10 gap-2 text-gray-600"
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
            Comments ({item.comments})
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


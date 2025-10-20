"use client";

import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { 
  addLike, 
  removeLike, 
  addBookmark, 
  removeBookmark,
  getUserInteractionStatus
} from '../firestore-helpers';

export interface UserInteractions {
  likes: Set<string>;
  bookmarks: Set<string>;
  isLoading: boolean;
  processingLikes: Set<string>;
  processingBookmarks: Set<string>;
}

export interface UseUserInteractionsReturn {
  interactions: UserInteractions;
  toggleLike: (itemId: string) => Promise<void>;
  toggleBookmark: (itemId: string) => Promise<void>;
  refreshInteractions: () => Promise<void>;
}

export function useUserInteractions(
  user: User | null, 
  itemType: string, 
  itemIds: string[]
): UseUserInteractionsReturn {
  const [interactions, setInteractions] = useState<UserInteractions>({
    likes: new Set(),
    bookmarks: new Set(),
    isLoading: true,
    processingLikes: new Set(),
    processingBookmarks: new Set()
  });

  const refreshInteractions = async () => {
    if (!user || itemIds.length === 0) {
      setInteractions({
        likes: new Set(),
        bookmarks: new Set(),
        isLoading: false,
        processingLikes: new Set(),
        processingBookmarks: new Set()
      });
      return;
    }

    try {
      setInteractions(prev => ({ ...prev, isLoading: true }));
      const status = await getUserInteractionStatus(user.uid, itemType, itemIds);
      setInteractions(prev => ({
        likes: status.likes,
        bookmarks: status.bookmarks,
        isLoading: false,
        processingLikes: prev.processingLikes,
        processingBookmarks: prev.processingBookmarks
      }));
    } catch (error) {
      console.error('Error loading user interactions:', error);
      setInteractions({
        likes: new Set(),
        bookmarks: new Set(),
        isLoading: false,
        processingLikes: new Set(),
        processingBookmarks: new Set()
      });
    }
  };

  useEffect(() => {
    refreshInteractions();
  }, [user, itemType, itemIds.join(',')]);

  const toggleLike = async (itemId: string) => {
    if (!user) return;

    // Prevent double-clicking
    if (interactions.processingLikes.has(itemId)) {
      return;
    }

    const isLiked = interactions.likes.has(itemId);
    
    // Mark as processing
    setInteractions(prev => ({
      ...prev,
      processingLikes: new Set([...prev.processingLikes, itemId])
    }));
    
    // Optimistic update
    setInteractions(prev => {
      const newLikes = new Set(prev.likes);
      if (isLiked) {
        newLikes.delete(itemId);
      } else {
        newLikes.add(itemId);
      }
      return { ...prev, likes: newLikes };
    });

    try {
      if (isLiked) {
        await removeLike(user.uid, itemType, itemId);
      } else {
        await addLike(user.uid, itemType, itemId);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      // Revert optimistic update on error
      setInteractions(prev => {
        const newLikes = new Set(prev.likes);
        if (isLiked) {
          newLikes.add(itemId);
        } else {
          newLikes.delete(itemId);
        }
        return { ...prev, likes: newLikes };
      });
    } finally {
      // Remove from processing
      setInteractions(prev => {
        const newProcessing = new Set(prev.processingLikes);
        newProcessing.delete(itemId);
        return { ...prev, processingLikes: newProcessing };
      });
    }
  };

  const toggleBookmark = async (itemId: string) => {
    if (!user) return;

    // Prevent double-clicking
    if (interactions.processingBookmarks.has(itemId)) {
      return;
    }

    const isBookmarked = interactions.bookmarks.has(itemId);
    
    // Mark as processing
    setInteractions(prev => ({
      ...prev,
      processingBookmarks: new Set([...prev.processingBookmarks, itemId])
    }));
    
    // Optimistic update
    setInteractions(prev => {
      const newBookmarks = new Set(prev.bookmarks);
      if (isBookmarked) {
        newBookmarks.delete(itemId);
      } else {
        newBookmarks.add(itemId);
      }
      return { ...prev, bookmarks: newBookmarks };
    });

    try {
      if (isBookmarked) {
        await removeBookmark(user.uid, itemType, itemId);
      } else {
        await addBookmark(user.uid, itemType, itemId);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      // Revert optimistic update on error
      setInteractions(prev => {
        const newBookmarks = new Set(prev.bookmarks);
        if (isBookmarked) {
          newBookmarks.add(itemId);
        } else {
          newBookmarks.delete(itemId);
        }
        return { ...prev, bookmarks: newBookmarks };
      });
    } finally {
      // Remove from processing
      setInteractions(prev => {
        const newProcessing = new Set(prev.processingBookmarks);
        newProcessing.delete(itemId);
        return { ...prev, processingBookmarks: newProcessing };
      });
    }
  };

  return {
    interactions,
    toggleLike,
    toggleBookmark,
    refreshInteractions
  };
}

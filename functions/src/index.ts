import * as functions from 'firebase-functions';
import { onCall } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin SDK
admin.initializeApp();

const db = admin.firestore();

/**
 * HTTP function to create a user profile after authentication
 * Called by the client after successful sign-in
 */
export const createUserProfile = onCall(async (request) => {
  if (!request.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  try {
    const { uid, email, displayName, photoURL } = request.auth.token;
    
    // Check if profile already exists
    const existingProfile = await db.collection('users').doc(uid).get();
    if (existingProfile.exists) {
      return { success: true, message: 'Profile already exists', userId: uid };
    }
    
    console.log(`Creating profile for new user: ${uid} (${email})`);

    // Create user profile document
    const userProfile = {
      uid,
      email: email || '',
      displayName: displayName || 'Anonymous User',
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      
      // Avatar settings
      avatarPreference: 'google' as const,
      customAvatarUrl: null,
      photoURL: photoURL || null,
      
      // Profile info
      role: 'user' as const, // New users default to 'user' role
      bio: '',
      
      // User preferences with dyslexia-friendly defaults
      preferences: {
        textToSpeechEnabled: true, // Enable by default for dyslexia support
        fontSize: 'medium' as const,
        fontFamily: 'opendyslexic' as const, // Dyslexia-friendly font by default
        highContrast: false
      },
      
      // Initialize stats
      stats: {
        totalBookmarks: 0,
        totalComments: 0,
        totalLikes: 0,
        contributionsSubmitted: 0
      },
      
      // Additional metadata
      lastLoginAt: admin.firestore.Timestamp.now(),
      signUpMethod: 'google', // Since we're using Google Auth
      isActive: true
    };

    // Save to Firestore
    await db.collection('users').doc(uid).set(userProfile);
    
    console.log(`Successfully created profile for user: ${uid}`);
    
    // Update app analytics
    await updateUserStats('increment');
    
    return { success: true, userId: uid, message: 'Profile created successfully' };
    
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw new functions.https.HttpsError('internal', 'Failed to create user profile');
  }
});

/**
 * HTTP function to manually delete a user profile and clean up their data
 * Call this when you need to clean up user data (since v2 doesn't have auth.onDelete)
 */
export const deleteUserProfile = onCall(async (request) => {
  // Verify the user is authenticated and is an admin
  if (!request.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }
  
  // Check if user is admin
  const userDoc = await db.collection('users').doc(request.auth.uid).get();
  if (!userDoc.exists || userDoc.data()?.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can delete user profiles');
  }
  
  const { uid } = request.data;
  
  if (!uid) {
    throw new functions.https.HttpsError('invalid-argument', 'uid is required');
  }
  
  try {
    console.log(`Cleaning up data for user: ${uid}`);
    
    // Delete user profile
    await db.collection('users').doc(uid).delete();
    
    // Clean up user subcollections
    const batch = db.batch();
    
    // Delete bookmarks
    const bookmarksSnapshot = await db.collection(`users/${uid}/bookmarks`).get();
    bookmarksSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    // Delete likes
    const likesSnapshot = await db.collection(`users/${uid}/likes`).get();
    likesSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    
    // Update user comments to mark as deleted user
    const commentsSnapshot = await db.collection('comments')
      .where('authorId', '==', uid)
      .get();
    
    const commentBatch = db.batch();
    commentsSnapshot.docs.forEach(doc => {
      commentBatch.update(doc.ref, {
        authorName: '[Deleted User]',
        authorPhotoURL: null,
        updatedAt: admin.firestore.Timestamp.now()
      });
    });
    
    if (!commentsSnapshot.empty) {
      await commentBatch.commit();
    }
    
    // Update app analytics
    await updateUserStats('decrement');
    
    console.log(`Successfully cleaned up data for user: ${uid}`);
    
    return { success: true, userId: uid };
    
  } catch (error) {
    console.error('Error deleting user profile:', error);
    throw new functions.https.HttpsError('internal', 'Failed to delete user profile');
  }
});

/**
 * Helper function to update user statistics in analytics collection
 */
async function updateUserStats(operation: 'increment' | 'decrement') {
  try {
    const statsRef = db.collection('analytics').doc('stats');
    const increment = operation === 'increment' ? 1 : -1;
    
    await statsRef.update({
      totalUsers: admin.firestore.FieldValue.increment(increment),
      updatedAt: admin.firestore.Timestamp.now()
    });
    
  } catch (error) {
    // If stats document doesn't exist, create it
    if ((error as any)?.code === 'not-found') {
      await db.collection('analytics').doc('stats').set({
        totalUsers: operation === 'increment' ? 1 : 0,
        totalTools: 0,
        totalQuotes: 0,
        totalFunFacts: 0,
        totalBooks: 0,
        totalComments: 0,
        updatedAt: admin.firestore.Timestamp.now()
      });
    } else {
      console.error('Error updating user stats:', error);
    }
  }
}

/**
 * HTTP function to manually create user profile (for testing or migration)
 * Call with POST request containing { uid, email, displayName }
 */
export const createUserProfileManual = onCall(async (request) => {
  // Verify the user is authenticated and is an admin
  if (!request.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }
  
  // Check if user is admin
  const userDoc = await db.collection('users').doc(request.auth.uid).get();
  if (!userDoc.exists || userDoc.data()?.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can manually create user profiles');
  }
  
  const { uid, email, displayName } = request.data;
  
  if (!uid || !email) {
    throw new functions.https.HttpsError('invalid-argument', 'uid and email are required');
  }
  
  try {
    const userProfile = {
      uid,
      email,
      displayName: displayName || 'Anonymous User',
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      avatarPreference: 'anonymous' as const,
      customAvatarUrl: null,
      photoURL: null,
      role: 'user' as const,
      bio: '',
      preferences: {
        textToSpeechEnabled: true,
        fontSize: 'medium' as const,
        fontFamily: 'opendyslexic' as const,
        highContrast: false
      },
      stats: {
        totalBookmarks: 0,
        totalComments: 0,
        totalLikes: 0,
        contributionsSubmitted: 0
      },
      lastLoginAt: admin.firestore.Timestamp.now(),
      signUpMethod: 'manual',
      isActive: true
    };

    await db.collection('users').doc(uid).set(userProfile);
    
    return { success: true, userId: uid, message: 'User profile created successfully' };
    
  } catch (error) {
    console.error('Error manually creating user profile:', error);
    throw new functions.https.HttpsError('internal', 'Failed to create user profile');
  }
});

/**
 * Scheduled function to clean up inactive users (runs monthly)
 * Marks users as inactive if they haven't logged in for 6 months
 */
export const cleanupInactiveUsers = onSchedule('0 0 1 * *', async (event) => {
    try {
      const sixMonthsAgo = admin.firestore.Timestamp.fromDate(
        new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) // 6 months ago
      );
      
      const inactiveUsersSnapshot = await db.collection('users')
        .where('lastLoginAt', '<', sixMonthsAgo)
        .where('isActive', '==', true)
        .get();
      
      const batch = db.batch();
      let count = 0;
      
      inactiveUsersSnapshot.docs.forEach(doc => {
        batch.update(doc.ref, {
          isActive: false,
          updatedAt: admin.firestore.Timestamp.now()
        });
        count++;
      });
      
      if (count > 0) {
        await batch.commit();
        console.log(`Marked ${count} users as inactive`);
      }
      
      console.log(`Cleanup completed: ${count} users marked as inactive`);
      
    } catch (error) {
      console.error('Error cleaning up inactive users:', error);
    }
  });

/**
 * HTTP function to update user's last login time
 * Call this from your client app when user logs in
 */
export const updateLastLogin = onCall(async (request) => {
  if (!request.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }
  
  try {
    await db.collection('users').doc(request.auth.uid).update({
      lastLoginAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      isActive: true
    });
    
    return { success: true };
    
  } catch (error) {
    console.error('Error updating last login:', error);
    throw new functions.https.HttpsError('internal', 'Failed to update last login');
  }
});

/**
 * HTTP function to add a comment to an item
 * Validates user authentication and updates comment counts
 */
export const addComment = onCall(async (request) => {
  if (!request.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { itemType, itemId, text } = request.data;

  // Validate input
  if (!itemType || !itemId || !text || typeof text !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'itemType, itemId, and text are required');
  }

  if (text.trim().length === 0) {
    throw new functions.https.HttpsError('invalid-argument', 'Comment text cannot be empty');
  }

  if (text.length > 1000) {
    throw new functions.https.HttpsError('invalid-argument', 'Comment text cannot exceed 1000 characters');
  }

  try {
    // Get user profile for author info
    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    if (!userDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'User profile not found');
    }

    const userData = userDoc.data();
    
    // Get collection name for the item
    const getCollectionName = (itemType: string): string => {
      switch (itemType) {
        case 'tool': return 'tools';
        case 'quote': return 'quotes';
        case 'funFact': return 'funFacts';
        case 'book': return 'books';
        case 'scholarship': return 'scholarships';
        default: throw new Error(`Unknown item type: ${itemType}`);
      }
    };

    // Verify the item exists
    const itemRef = db.collection(getCollectionName(itemType)).doc(itemId);
    const itemDoc = await itemRef.get();
    if (!itemDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Item not found');
    }

    // Create the comment
    const commentData = {
      text: text.trim(),
      itemType,
      itemId,
      authorId: request.auth.uid,
      authorName: userData?.displayName || 'Anonymous User',
      authorPhotoURL: userData?.photoURL || null,
      likes: 0,
      replies: 0,
      status: 'active',
      flagCount: 0,
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      edited: false
    };

    // Use a batch to ensure atomicity
    const batch = db.batch();

    // Add the comment
    const commentRef = db.collection('comments').doc();
    batch.set(commentRef, commentData);

    // Increment the comment count on the item
    batch.update(itemRef, {
      comments: admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.Timestamp.now()
    });

    // Update user stats
    const userRef = db.collection('users').doc(request.auth.uid);
    batch.update(userRef, {
      'stats.totalComments': admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.Timestamp.now()
    });

    await batch.commit();

    console.log(`Comment added by user ${request.auth.uid} on ${itemType} ${itemId}`);
    
    return { 
      success: true, 
      commentId: commentRef.id,
      message: 'Comment added successfully' 
    };

  } catch (error) {
    console.error('Error adding comment:', error);
    
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    
    throw new functions.https.HttpsError('internal', 'Failed to add comment');
  }
});

/**
 * HTTP function to delete a comment
 * Only allows users to delete their own comments, or admins to delete any comment
 */
export const deleteComment = onCall(async (request) => {
  if (!request.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { commentId } = request.data;

  if (!commentId) {
    throw new functions.https.HttpsError('invalid-argument', 'commentId is required');
  }

  try {
    // Get the comment
    const commentRef = db.collection('comments').doc(commentId);
    const commentDoc = await commentRef.get();
    
    if (!commentDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Comment not found');
    }

    const commentData = commentDoc.data();
    
    // Check permissions - user can delete their own comments
    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    const userData = userDoc.data();
    const isAdmin = userData?.role === 'admin' || userData?.role === 'moderator';
    const isOwner = commentData?.authorId === request.auth.uid;

    if (!isOwner && !isAdmin) {
      throw new functions.https.HttpsError('permission-denied', 'You can only delete your own comments');
    }

    // Get collection name for the item
    const getCollectionName = (itemType: string): string => {
      switch (itemType) {
        case 'tool': return 'tools';
        case 'quote': return 'quotes';
        case 'funFact': return 'funFacts';
        case 'book': return 'books';
        case 'scholarship': return 'scholarships';
        default: throw new Error(`Unknown item type: ${itemType}`);
      }
    };

    // Use a batch for atomicity
    const batch = db.batch();

    // Delete the comment
    batch.delete(commentRef);

    // Decrement the comment count on the item
    const itemRef = db.collection(getCollectionName(commentData!.itemType)).doc(commentData!.itemId);
    batch.update(itemRef, {
      comments: admin.firestore.FieldValue.increment(-1),
      updatedAt: admin.firestore.Timestamp.now()
    });

    // Update user stats (only if deleting own comment)
    if (isOwner) {
      const userRef = db.collection('users').doc(commentData!.authorId);
      batch.update(userRef, {
        'stats.totalComments': admin.firestore.FieldValue.increment(-1),
        updatedAt: admin.firestore.Timestamp.now()
      });
    }

    await batch.commit();

    console.log(`Comment ${commentId} deleted by user ${request.auth.uid}`);
    
    return { success: true, message: 'Comment deleted successfully' };

  } catch (error) {
    console.error('Error deleting comment:', error);
    
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    
    throw new functions.https.HttpsError('internal', 'Failed to delete comment');
  }
});

/**
 * HTTP function to like/unlike a comment
 */
export const toggleCommentLike = onCall(async (request) => {
  if (!request.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { commentId } = request.data;

  if (!commentId) {
    throw new functions.https.HttpsError('invalid-argument', 'commentId is required');
  }

  try {
    const userId = request.auth.uid;
    const commentRef = db.collection('comments').doc(commentId);
    const commentDoc = await commentRef.get();
    
    if (!commentDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Comment not found');
    }

    // Check if user has already liked this comment
    const likeRef = db.collection(`comments/${commentId}/likes`).doc(userId);
    const likeDoc = await likeRef.get();
    
    const batch = db.batch();
    
    if (likeDoc.exists) {
      // Unlike: remove like and decrement count
      batch.delete(likeRef);
      batch.update(commentRef, {
        likes: admin.firestore.FieldValue.increment(-1),
        updatedAt: admin.firestore.Timestamp.now()
      });
    } else {
      // Like: add like and increment count
      batch.set(likeRef, {
        userId,
        createdAt: admin.firestore.Timestamp.now()
      });
      batch.update(commentRef, {
        likes: admin.firestore.FieldValue.increment(1),
        updatedAt: admin.firestore.Timestamp.now()
      });
    }

    await batch.commit();

    const action = likeDoc.exists ? 'unliked' : 'liked';
    console.log(`Comment ${commentId} ${action} by user ${userId}`);
    
    return { 
      success: true, 
      action,
      message: `Comment ${action} successfully` 
    };

  } catch (error) {
    console.error('Error toggling comment like:', error);
    
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    
    throw new functions.https.HttpsError('internal', 'Failed to toggle comment like');
  }
});

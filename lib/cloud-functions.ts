import { httpsCallable, connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import { app } from './firebase';

// Initialize Cloud Functions
const functions = getFunctions(app);

// Connect to emulator in development (uncomment for local testing)
// if (process.env.NODE_ENV === 'development') {
//   connectFunctionsEmulator(functions, 'localhost', 5001);
// }

// Cloud Function references
export const updateLastLoginFunction = httpsCallable(functions, 'updateLastLogin');
export const createUserProfileFunction = httpsCallable(functions, 'createUserProfile');
export const createUserProfileManualFunction = httpsCallable(functions, 'createUserProfileManual');
export const addCommentFunction = httpsCallable(functions, 'addComment');
export const deleteCommentFunction = httpsCallable(functions, 'deleteComment');
export const toggleCommentLikeFunction = httpsCallable(functions, 'toggleCommentLike');

/**
 * Update user's last login timestamp
 * Call this after successful authentication
 */
export async function updateLastLogin(): Promise<{ success: boolean }> {
  try {
    const result = await updateLastLoginFunction();
    return result.data as { success: boolean };
  } catch (error) {
    console.error('Error updating last login:', error);
    return { success: false };
  }
}

/**
 * Create a user profile after authentication
 * Call this after successful sign-in for new users
 */
export async function createUserProfile(): Promise<{ success: boolean; userId?: string; message?: string }> {
  try {
    const result = await createUserProfileFunction();
    return result.data as { success: boolean; userId?: string; message?: string };
  } catch (error) {
    console.error('Error creating user profile:', error);
    return { success: false, message: 'Failed to create user profile' };
  }
}

/**
 * Manually create a user profile (admin only)
 * Used for testing or migration purposes
 */
export async function createUserProfileManual(
  uid: string,
  email: string,
  displayName?: string
): Promise<{ success: boolean; userId?: string; message?: string }> {
  try {
    const result = await createUserProfileManualFunction({
      uid,
      email,
      displayName
    });
    return result.data as { success: boolean; userId?: string; message?: string };
  } catch (error) {
    console.error('Error creating user profile manually:', error);
    return { success: false };
  }
}

/**
 * Enhanced sign in function that also updates last login
 */
export async function signInWithGoogleAndUpdateLogin(): Promise<any> {
  try {
    // Import the existing signInWithGoogle function
    const { signInWithGoogle } = await import('./firebase');
    
    // Sign in with Google
    const user = await signInWithGoogle();
    
    if (user) {
      // Update last login timestamp
      await updateLastLogin();
    }
    
    return user;
  } catch (error) {
    console.error('Error in enhanced sign in:', error);
    throw error;
  }
}

/**
 * Check if user profile exists and create if needed
 * This is a fallback for cases where the Cloud Function might not have triggered
 */
export async function ensureUserProfile(user: any): Promise<void> {
  try {
    const { getUserProfile, createUserProfile } = await import('./firestore-helpers');
    
    // Check if profile exists
    const profile = await getUserProfile(user.uid);
    
    if (!profile) {
      console.log('User profile not found, creating...');
      
      // Create user profile using Firestore helper
      const profileData = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'Anonymous User',
        createdAt: new Date() as any, // Will be converted to Timestamp
        updatedAt: new Date() as any,
        avatarPreference: 'google' as const,
        customAvatarUrl: null,
        photoURL: user.photoURL || null,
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
        }
      };
      
      await createUserProfile(user.uid, profileData);
      console.log('User profile created successfully');
    }
  } catch (error) {
    console.error('Error ensuring user profile:', error);
  }
}

/**
 * Add a comment to an item using Cloud Function
 */
export async function addComment(
  itemType: string,
  itemId: string,
  text: string
): Promise<{ success: boolean; commentId?: string; message?: string }> {
  try {
    const result = await addCommentFunction({
      itemType,
      itemId,
      text
    });
    return result.data as { success: boolean; commentId?: string; message?: string };
  } catch (error) {
    console.error('Error adding comment:', error);
    return { success: false, message: 'Failed to add comment' };
  }
}

/**
 * Delete a comment using Cloud Function
 */
export async function deleteComment(
  commentId: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await deleteCommentFunction({
      commentId
    });
    return result.data as { success: boolean; message?: string };
  } catch (error) {
    console.error('Error deleting comment:', error);
    return { success: false, message: 'Failed to delete comment' };
  }
}

/**
 * Toggle like on a comment using Cloud Function
 */
export async function toggleCommentLike(
  commentId: string
): Promise<{ success: boolean; action?: string; message?: string }> {
  try {
    const result = await toggleCommentLikeFunction({
      commentId
    });
    return result.data as { success: boolean; action?: string; message?: string };
  } catch (error) {
    console.error('Error toggling comment like:', error);
    return { success: false, message: 'Failed to toggle comment like' };
  }
}

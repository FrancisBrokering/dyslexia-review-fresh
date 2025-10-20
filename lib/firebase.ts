// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User } from "firebase/auth";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBWstaUBHxxt2oJ5IJaZRa2XjUsCbFDoTs",
  authDomain: "dyslexia-review.firebaseapp.com",
  projectId: "dyslexia-review",
  storageBucket: "dyslexia-review.firebasestorage.app",
  messagingSenderId: "1055941752865",
  appId: "1:1055941752865:web:58ebfd2c7748937ac18b60",
  measurementId: "G-GPH2FWMXBZ"
};

// Initialize Firebase (only if not already initialized)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firebase services
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const storage = getStorage(app);
const db = getFirestore(app);

// Auth functions
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    
    // Update last login timestamp and create profile if needed via Cloud Functions
    if (result.user) {
      try {
        const { updateLastLogin, createUserProfile } = await import('./cloud-functions');
        
        // Create user profile (will check if it already exists)
        await createUserProfile();
        
        // Update last login timestamp
        await updateLastLogin();
      } catch (error) {
        // Don't throw error for profile/login tracking failure
        console.warn('Could not update user profile or last login:', error);
      }
    }
    
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    throw error;
  }
};

export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
};

// Upload custom avatar to Firebase Storage
export const uploadCustomAvatar = async (userId: string, file: File): Promise<string> => {
  try {
    // Create a reference to the storage location
    const storageRef = ref(storage, `avatars/${userId}/profile.${file.name.split('.').pop()}`);
    
    // Upload the file
    await uploadBytes(storageRef, file);
    
    // Get the download URL
    const downloadURL = await getDownloadURL(storageRef);
    
    return downloadURL;
  } catch (error) {
    console.error("Error uploading avatar:", error);
    throw error;
  }
};

// Delete custom avatar from Firebase Storage
export const deleteCustomAvatar = async (userId: string) => {
  try {
    const storageRef = ref(storage, `avatars/${userId}/profile`);
    await deleteObject(storageRef);
  } catch (error) {
    // Ignore error if file doesn't exist
    console.log("No avatar to delete or error deleting:", error);
  }
};

// Save user profile preferences to Firestore
export const saveUserProfile = async (userId: string, data: {
  avatarPreference: 'google' | 'custom' | 'anonymous';
  customAvatarUrl?: string | null;
}) => {
  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, data, { merge: true });
  } catch (error) {
    console.error("Error saving user profile:", error);
    throw error;
  }
};

// Load user profile preferences from Firestore
export const loadUserProfile = async (userId: string) => {
  try {
    const userDocRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userDocRef);
    
    if (docSnap.exists()) {
      return docSnap.data() as {
        avatarPreference: 'google' | 'custom' | 'anonymous';
        customAvatarUrl?: string | null;
      };
    }
    return null;
  } catch (error) {
    console.error("Error loading user profile:", error);
    return null;
  }
};

export { auth, analytics, app, storage, db };
export type { User };


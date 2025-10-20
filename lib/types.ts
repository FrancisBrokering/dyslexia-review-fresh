import { Timestamp } from "firebase/firestore";

// Base types
export type ItemType = 'tool' | 'quote' | 'funFact' | 'book' | 'scholarship' | 'event';
export type UserRole = 'user' | 'admin' | 'moderator';
export type ItemStatus = 'active' | 'archived';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';
export type CommentStatus = 'active' | 'flagged' | 'removed';

// User Schema
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  
  // Avatar Settings
  avatarPreference: 'google' | 'custom' | 'anonymous';
  customAvatarUrl?: string | null;
  photoURL?: string;
  
  // Profile Info
  role: UserRole;
  bio?: string;
  
  // User Preferences
  preferences: {
    textToSpeechEnabled: boolean;
    fontSize: 'small' | 'medium' | 'large';
    fontFamily: 'default' | 'opendyslexic' | 'arial';
    highContrast: boolean;
  };
  
  // Statistics
  stats: {
    totalBookmarks: number;
    totalComments: number;
    totalLikes: number;
    contributionsSubmitted: number;
  };
}

// Tool Schema
export interface Tool {
  id: string;
  title: string;
  description: string;
  source?: string; // Source URL for the description
  icon: string;
  websiteUrl: string;
  
  // Categorization
  category: 'textToSpeech' | 'speechToText' | 'typingAssistant' | 'other';
  tags?: string[];
  
  // Platforms
  platforms?: string[];
  
  // Pricing
  pricing?: {
    type: 'free' | 'freemium' | 'paid' | 'subscription';
    price?: string;
  };
  
  // Engagement Metrics
  likes: number;
  comments: number;
  bookmarks: number;
  views: number;
  
  // Metadata
  submittedBy: string;
  status: ItemStatus;
  featured: boolean;
  priority?: number; // Higher priority = displayed first (default: 0)
  createdAt: Timestamp;
  updatedAt: Timestamp;
  
  // Additional Info
  tutorialUrl?: string;
  videoUrl?: string;
  screenshots?: string[];
}

// Quote Schema
export interface Quote {
  id: string;
  name: string;
  quote: string;
  imageUrl: string;
  source?: string; // Source URL for the quote
  
  // Additional Info
  bio?: string;
  profession?: string;
  achievements?: string[];
  
  // Engagement Metrics
  likes: number;
  comments: number;
  bookmarks: number;
  views: number;
  
  // Metadata
  submittedBy: string;
  status: ItemStatus;
  featured: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  
  // Categorization
  tags: string[];
}

// Fun Fact Schema
export interface FunFact {
  id: string;
  content: string;
  source: string;
  sourceUrl?: string;
  imageUrl?: string;
  
  // Engagement Metrics
  likes: number;
  comments: number;
  bookmarks: number;
  views: number;
  
  // Metadata
  submittedBy: string;
  status: ItemStatus;
  featured: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  
  // Categorization
  category: string;
  tags: string[];
}

// Book Schema
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  year: string;
  publisher?: string;
  
  // Visual
  coverImage: string;
  coverColor: string;
  
  // Content
  description: string;
  summary?: string;
  
  // Categorization
  category: 'recommended' | 'research' | 'children' | 'memoir' | 'guide';
  tags: string[];
  ageGroup?: string;
  
  // Links
  purchaseLinks?: {
    amazon?: string;
    barnes?: string;
    bookshop?: string;
  };
  
  // Engagement Metrics
  likes: number;
  comments: number;
  bookmarks: number;
  views: number;
  rating?: number;
  ratingCount?: number;
  
  // Metadata
  submittedBy: string;
  status: ItemStatus;
  featured: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Scholarship Schema
export interface Scholarship {
  id: string;
  name: string;
  organization: string;
  logo: string;
  description: string;
  
  // Details
  amount: string;
  deadline?: string;
  location: string;
  websiteUrl: string;
  applicationUrl?: string;
  
  // Eligibility
  eligibility: {
    gpa?: string;
    ageRange?: string;
    educationLevel: string[];
    requirements: string[];
  };
  
  // Metadata
  status: ItemStatus;
  featured: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  
  // Engagement
  likes: number;
  comments: number;
  bookmarks: number;
  views: number;
}

// Event Schema
export interface Event {
  id: string;
  title: string;
  logo: string;
  date: string;
  location: string;
  description?: string;
  websiteUrl?: string;
  
  // Engagement Metrics
  likes: number;
  comments: number;
  bookmarks: number;
  views: number;
  
  // Metadata
  status: ItemStatus;
  featured: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Under Review Schema
export interface UnderReviewSubmission {
  id: string;
  type: ItemType;
  status: SubmissionStatus;
  
  // The actual content (structure depends on type)
  data: any;
  
  // Submission Info
  submittedBy: string;
  submitterEmail?: string;
  submittedAt: Timestamp;
  
  // Moderation Info
  reviewedBy?: string;
  reviewedAt?: Timestamp;
  reviewNotes?: string;
  
  // If rejected
  rejectionReason?: string;
}

// User Interaction Schemas
export interface UserBookmark {
  itemType: ItemType;
  itemId: string;
  createdAt: Timestamp;
}

export interface UserLike {
  itemType: ItemType;
  itemId: string;
  createdAt: Timestamp;
}

// Comment Schema
export interface Comment {
  id: string;
  text: string;
  
  // Reference
  itemType: ItemType;
  itemId: string;
  
  // Author Info
  authorId: string;
  authorName: string;
  authorPhotoURL?: string;
  
  // Engagement
  likes: number;
  replies: number;
  
  // Moderation
  status: CommentStatus;
  flagCount?: number;
  
  // Metadata
  createdAt: Timestamp;
  updatedAt: Timestamp;
  edited: boolean;
}

// Analytics Schemas
export interface AppStats {
  totalUsers: number;
  totalTools: number;
  totalQuotes: number;
  totalFunFacts: number;
  totalBooks: number;
  totalComments: number;
  updatedAt: Timestamp;
}

export interface DailyAnalytics {
  date: string; // YYYY-MM-DD
  activeUsers: number;
  newUsers: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalBookmarks: number;
}

// Legacy types for compatibility with existing code
export interface UnderReviewTool {
  id: string;
  title: string;
  description: string;
  category: string;
  submittedAt: Date;
}

export interface UnderReviewInspiration {
  id: string;
  type: string;
  name?: string;
  quote?: string;
  content?: string;
  source?: string;
  submittedAt: Date;
}

// Helper types for form submissions
export interface ToolSubmission {
  title: string;
  description: string;
  category: string;
  websiteUrl?: string;
  platforms?: string[];
  pricing?: {
    type: 'free' | 'freemium' | 'paid' | 'subscription';
    price?: string;
  };
  tags?: string[];
}

export interface QuoteSubmission {
  name: string;
  quote: string;
  bio?: string;
  profession?: string;
  achievements?: string[];
  tags?: string[];
}

export interface FunFactSubmission {
  content: string;
  source: string;
  sourceUrl?: string;
  imageUrl?: string;
  category?: string;
  tags?: string[];
}

export interface BookSubmission {
  title: string;
  author: string;
  isbn?: string;
  year: string;
  publisher?: string;
  description: string;
  summary?: string;
  category: 'recommended' | 'research' | 'children' | 'memoir' | 'guide';
  tags?: string[];
  ageGroup?: string;
  purchaseLinks?: {
    amazon?: string;
    barnes?: string;
    bookshop?: string;
  };
}

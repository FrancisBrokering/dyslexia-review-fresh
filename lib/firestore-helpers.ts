import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  Timestamp,
  QueryConstraint,
  increment 
} from "firebase/firestore";
import { db } from "./firebase";
import { 
  Tool, 
  Quote, 
  FunFact, 
  Book, 
  Scholarship,
  Event, 
  UserProfile,
  Comment,
  UnderReviewSubmission,
  UserBookmark,
  UserLike 
} from "./types";

// Helper function to get collection name from item type
function getCollectionName(itemType: string): string {
  switch (itemType) {
    case 'tool':
      return 'tools';
    case 'quote':
      return 'quotes';
    case 'funFact':
      return 'funFacts';
    case 'book':
      return 'books';
    case 'scholarship':
      return 'scholarships';
    case 'event':
      return 'events';
    default:
      throw new Error(`Unknown item type: ${itemType}`);
  }
}

// Generic helper functions
export async function getCollectionData<T>(
  collectionName: string, 
  constraints: QueryConstraint[] = []
): Promise<T[]> {
  try {
    const q = query(collection(db, collectionName), ...constraints);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    } as T));
  } catch (error) {
    console.error(`Error fetching ${collectionName}:`, error);
    return [];
  }
}

export async function getDocumentById<T>(
  collectionName: string, 
  id: string
): Promise<T | null> {
  try {
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T;
    }
    return null;
  } catch (error) {
    console.error(`Error fetching document ${id} from ${collectionName}:`, error);
    return null;
  }
}

// Tools
export async function getTools(category?: string): Promise<Tool[]> {
  // Always use simple query and sort in memory to ensure priority is respected
  try {
    const simpleConstraints: QueryConstraint[] = [
      where("status", "==", "active")
    ];
    
    if (category) {
      simpleConstraints.push(where("category", "==", category));
    }
    
    // Get data and sort in memory to respect priority
    const tools = await getCollectionData<Tool>("tools", simpleConstraints);
    return tools.sort((a, b) => {
      // Sort by priority first (higher priority first)
      const priorityA = a.priority ?? 0;
      const priorityB = b.priority ?? 0;
      if (priorityA !== priorityB) return priorityB - priorityA;
      
      // Then sort featured first, then by likes
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return b.likes - a.likes;
    });
  } catch (error: any) {
    console.error("Error fetching tools:", error);
    return [];
  }
}

export async function getFeaturedTools(limitCount = 5): Promise<Tool[]> {
  try {
    return await getCollectionData<Tool>("tools", [
      where("status", "==", "active"),
      where("featured", "==", true),
      orderBy("likes", "desc"),
      limit(limitCount)
    ]);
  } catch (error: any) {
    console.warn("Index not ready for featured tools, using fallback:", error.message);
    const tools = await getCollectionData<Tool>("tools", [
      where("status", "==", "active"),
      where("featured", "==", true)
    ]);
    return tools.sort((a, b) => b.likes - a.likes).slice(0, limitCount);
  }
}

export async function getToolById(id: string): Promise<Tool | null> {
  return getDocumentById<Tool>("tools", id);
}

// Quotes
export async function getQuotes(): Promise<Quote[]> {
  return getCollectionData<Quote>("quotes", [
    where("status", "==", "active"),
    orderBy("featured", "desc"),
    orderBy("likes", "desc")
  ]);
}

export async function getFeaturedQuotes(limitCount = 5): Promise<Quote[]> {
  return getCollectionData<Quote>("quotes", [
    where("status", "==", "active"),
    where("featured", "==", true),
    orderBy("likes", "desc"),
    limit(limitCount)
  ]);
}

export async function getQuoteById(id: string): Promise<Quote | null> {
  return getDocumentById<Quote>("quotes", id);
}

// Fun Facts
export async function getFunFacts(): Promise<FunFact[]> {
  return getCollectionData<FunFact>("funFacts", [
    where("status", "==", "active"),
    orderBy("featured", "desc"),
    orderBy("likes", "desc")
  ]);
}

export async function getFeaturedFunFacts(limitCount = 5): Promise<FunFact[]> {
  return getCollectionData<FunFact>("funFacts", [
    where("status", "==", "active"),
    where("featured", "==", true),
    orderBy("likes", "desc"),
    limit(limitCount)
  ]);
}

export async function getFunFactById(id: string): Promise<FunFact | null> {
  return getDocumentById<FunFact>("funFacts", id);
}

// Books
export async function getBooks(category?: string): Promise<Book[]> {
  const constraints: QueryConstraint[] = [
    where("status", "==", "active"),
    orderBy("featured", "desc"),
    orderBy("likes", "desc")
  ];
  
  if (category) {
    constraints.unshift(where("category", "==", category));
  }
  
  return getCollectionData<Book>("books", constraints);
}

export async function getFeaturedBooks(limitCount = 5): Promise<Book[]> {
  return getCollectionData<Book>("books", [
    where("status", "==", "active"),
    where("featured", "==", true),
    orderBy("likes", "desc"),
    limit(limitCount)
  ]);
}

export async function getBookById(id: string): Promise<Book | null> {
  return getDocumentById<Book>("books", id);
}

// Scholarships
export async function getScholarships(): Promise<Scholarship[]> {
  return getCollectionData<Scholarship>("scholarships", [
    where("status", "==", "active"),
    orderBy("featured", "desc"),
    orderBy("views", "desc")
  ]);
}

export async function getFeaturedScholarships(limitCount = 5): Promise<Scholarship[]> {
  return getCollectionData<Scholarship>("scholarships", [
    where("status", "==", "active"),
    where("featured", "==", true),
    orderBy("views", "desc"),
    limit(limitCount)
  ]);
}

export async function getScholarshipById(id: string): Promise<Scholarship | null> {
  return getDocumentById<Scholarship>("scholarships", id);
}

// Events
export async function getEvents(): Promise<Event[]> {
  return getCollectionData<Event>("events", [
    where("status", "==", "active"),
    orderBy("featured", "desc"),
    orderBy("views", "desc")
  ]);
}

export async function getFeaturedEvents(limitCount = 5): Promise<Event[]> {
  return getCollectionData<Event>("events", [
    where("status", "==", "active"),
    where("featured", "==", true),
    orderBy("views", "desc"),
    limit(limitCount)
  ]);
}

export async function getEventById(id: string): Promise<Event | null> {
  return getDocumentById<Event>("events", id);
}

// User Profile
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  return getDocumentById<UserProfile>("users", userId);
}

export async function createUserProfile(userId: string, profileData: Omit<UserProfile, 'uid'>): Promise<void> {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      uid: userId,
      ...profileData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error("Error creating user profile:", error);
    throw error;
  }
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
}

// User Interactions
export async function getUserBookmarks(userId: string): Promise<UserBookmark[]> {
  return getCollectionData<UserBookmark>(`users/${userId}/bookmarks`, [
    orderBy("createdAt", "desc")
  ]);
}

export async function addBookmark(userId: string, itemType: string, itemId: string): Promise<void> {
  try {
    // First check if user has already bookmarked this item
    const bookmarksRef = collection(db, `users/${userId}/bookmarks`);
    const existingBookmarkQuery = query(bookmarksRef, where("itemType", "==", itemType), where("itemId", "==", itemId));
    const existingBookmarks = await getDocs(existingBookmarkQuery);
    
    if (!existingBookmarks.empty) {
      console.log("User has already bookmarked this item");
      return; // Don't add duplicate bookmark
    }

    // Add to user's bookmarks subcollection
    await addDoc(bookmarksRef, {
      itemType,
      itemId,
      createdAt: Timestamp.now()
    });

    // Increment the bookmarks count on the item
    const itemRef = doc(db, getCollectionName(itemType), itemId);
    await updateDoc(itemRef, {
      bookmarks: increment(1),
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error("Error adding bookmark:", error);
    throw error;
  }
}

export async function removeBookmark(userId: string, itemType: string, itemId: string): Promise<void> {
  try {
    // Find and remove from user's bookmarks subcollection
    const bookmarksRef = collection(db, `users/${userId}/bookmarks`);
    const q = query(bookmarksRef, where("itemType", "==", itemType), where("itemId", "==", itemId));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const bookmarkDoc = querySnapshot.docs[0];
      await deleteDoc(bookmarkDoc.ref);

      // Decrement the bookmarks count on the item
      const itemRef = doc(db, getCollectionName(itemType), itemId);
      await updateDoc(itemRef, {
        bookmarks: increment(-1),
        updatedAt: Timestamp.now()
      });
    }
  } catch (error) {
    console.error("Error removing bookmark:", error);
    throw error;
  }
}

export async function getUserLikes(userId: string): Promise<UserLike[]> {
  return getCollectionData<UserLike>(`users/${userId}/likes`, [
    orderBy("createdAt", "desc")
  ]);
}

// Check if user has liked an item
export async function hasUserLiked(userId: string, itemType: string, itemId: string): Promise<boolean> {
  try {
    const likesRef = collection(db, `users/${userId}/likes`);
    const q = query(likesRef, where("itemType", "==", itemType), where("itemId", "==", itemId));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error checking user like:", error);
    return false;
  }
}

// Check if user has bookmarked an item
export async function hasUserBookmarked(userId: string, itemType: string, itemId: string): Promise<boolean> {
  try {
    const bookmarksRef = collection(db, `users/${userId}/bookmarks`);
    const q = query(bookmarksRef, where("itemType", "==", itemType), where("itemId", "==", itemId));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error checking user bookmark:", error);
    return false;
  }
}

// Get user's interaction status for multiple items
export async function getUserInteractionStatus(userId: string, itemType: string, itemIds: string[]): Promise<{
  likes: Set<string>;
  bookmarks: Set<string>;
}> {
  try {
    const [likesSnapshot, bookmarksSnapshot] = await Promise.all([
      getDocs(query(collection(db, `users/${userId}/likes`), where("itemType", "==", itemType))),
      getDocs(query(collection(db, `users/${userId}/bookmarks`), where("itemType", "==", itemType)))
    ]);

    const likes = new Set(
      likesSnapshot.docs
        .map(doc => doc.data().itemId)
        .filter(id => itemIds.includes(id))
    );

    const bookmarks = new Set(
      bookmarksSnapshot.docs
        .map(doc => doc.data().itemId)
        .filter(id => itemIds.includes(id))
    );

    return { likes, bookmarks };
  } catch (error) {
    console.error("Error getting user interaction status:", error);
    return { likes: new Set(), bookmarks: new Set() };
  }
}

export async function addLike(userId: string, itemType: string, itemId: string): Promise<void> {
  try {
    // First check if user has already liked this item
    const likesRef = collection(db, `users/${userId}/likes`);
    const existingLikeQuery = query(likesRef, where("itemType", "==", itemType), where("itemId", "==", itemId));
    const existingLikes = await getDocs(existingLikeQuery);
    
    if (!existingLikes.empty) {
      console.log("User has already liked this item");
      return; // Don't add duplicate like
    }

    // Add to user's likes subcollection
    await addDoc(likesRef, {
      itemType,
      itemId,
      createdAt: Timestamp.now()
    });

    // Increment the likes count on the item
    const itemRef = doc(db, getCollectionName(itemType), itemId);
    await updateDoc(itemRef, {
      likes: increment(1),
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error("Error adding like:", error);
    throw error;
  }
}

export async function removeLike(userId: string, itemType: string, itemId: string): Promise<void> {
  try {
    // Find and remove from user's likes subcollection
    const likesRef = collection(db, `users/${userId}/likes`);
    const q = query(likesRef, where("itemType", "==", itemType), where("itemId", "==", itemId));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const likeDoc = querySnapshot.docs[0];
      await deleteDoc(likeDoc.ref);

      // Decrement the likes count on the item
      const itemRef = doc(db, getCollectionName(itemType), itemId);
      await updateDoc(itemRef, {
        likes: increment(-1),
        updatedAt: Timestamp.now()
      });
    }
  } catch (error) {
    console.error("Error removing like:", error);
    throw error;
  }
}

// Comments
export async function getComments(itemType: string, itemId: string): Promise<Comment[]> {
  try {
    // For now, use a simple query that works with existing indexes
    // We'll just get all active comments and filter/sort in memory
    const allComments = await getCollectionData<Comment>("comments", [
      where("status", "==", "active")
    ]);
    
    // Filter and sort in memory
    const filteredComments = allComments
      .filter(comment => comment.itemType === itemType && comment.itemId === itemId)
      .sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || (a.createdAt instanceof Date ? a.createdAt : new Date());
        const bTime = b.createdAt?.toDate?.() || (b.createdAt instanceof Date ? b.createdAt : new Date());
        return bTime.getTime() - aTime.getTime();
      });
    
    console.log(`Filtered ${filteredComments.length} comments for ${itemType} ${itemId} from ${allComments.length} total`);
    return filteredComments;
    
  } catch (error: any) {
    console.error("Error fetching comments:", error);
    // Return empty array if query fails
    return [];
  }
}

export async function addComment(
  userId: string, 
  userName: string, 
  userPhotoURL: string | undefined,
  itemType: string, 
  itemId: string, 
  text: string
): Promise<void> {
  try {
    const commentRef = collection(db, "comments");
    await addDoc(commentRef, {
      text,
      itemType,
      itemId,
      authorId: userId,
      authorName: userName,
      authorPhotoURL: userPhotoURL || null,
      likes: 0,
      replies: 0,
      status: "active",
      flagCount: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      edited: false
    });

    // Update comment count on the item
    const itemRef = doc(db, getCollectionName(itemType), itemId);
    await updateDoc(itemRef, {
      comments: increment(1),
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    throw error;
  }
}

/**
 * Get comments with formatted timestamps for display
 */
export async function getCommentsForDisplay(itemType: string, itemId: string): Promise<any[]> {
  try {
    console.log(`Fetching comments for ${itemType} ${itemId}`);
    const comments = await getComments(itemType, itemId);
    console.log(`Found ${comments.length} comments for ${itemType} ${itemId}`);
    
    return comments.map(comment => ({
      id: comment.id,
      author: {
        name: comment.authorName,
        avatar: comment.authorPhotoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.authorName}`,
        username: `@${comment.authorName.toLowerCase().replace(/\s+/g, '')}`
      },
      content: comment.text,
      timestamp: formatTimestamp(comment.createdAt),
      likes: comment.likes,
      authorId: comment.authorId,
      canDelete: false // This will be set on the client side based on current user
    }));
  } catch (error) {
    console.error("Error getting comments for display:", error);
    return [];
  }
}

/**
 * Format Firestore timestamp for display
 */
function formatTimestamp(timestamp: any): string {
  try {
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diffInMs / (1000 * 60));
    const hours = Math.floor(diffInMs / (1000 * 60 * 60));
    const days = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 30) return `${days}d ago`;
    
    return date.toLocaleDateString();
  } catch (error) {
    console.error("Error formatting timestamp:", error);
    return 'Unknown';
  }
}

// Submissions
export async function submitForReview(
  userId: string,
  userEmail: string,
  type: string,
  data: any
): Promise<void> {
  try {
    const submissionRef = collection(db, "underReview");
    await addDoc(submissionRef, {
      type,
      status: "pending",
      data,
      submittedBy: userId,
      submitterEmail: userEmail,
      submittedAt: Timestamp.now()
    });
  } catch (error) {
    console.error("Error submitting for review:", error);
    throw error;
  }
}

// Search functions
export async function searchTools(searchTerm: string): Promise<Tool[]> {
  // Note: Firestore doesn't support full-text search natively
  // For production, consider using Algolia or similar service
  const tools = await getTools();
  return tools.filter(tool => {
    const titleMatch = tool.title.toLowerCase().includes(searchTerm.toLowerCase());
    const descMatch = tool.description.toLowerCase().includes(searchTerm.toLowerCase());
    const tagMatch = tool.tags ? tool.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) : false;
    return titleMatch || descMatch || tagMatch;
  });
}

export async function searchContent(searchTerm: string): Promise<{
  tools: Tool[];
  quotes: Quote[];
  funFacts: FunFact[];
  books: Book[];
}> {
  const [tools, quotes, funFacts, books] = await Promise.all([
    searchTools(searchTerm),
    getQuotes(),
    getFunFacts(),
    getBooks()
  ]);

  return {
    tools,
    quotes: quotes.filter(quote => 
      quote.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.quote.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    funFacts: funFacts.filter(fact => 
      fact.content.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    books: books.filter(book => 
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
  };
}

"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { ToolSection } from "@/components/ToolSection";
import { ToolListView } from "@/components/ToolListView";
import { ToolDetailView } from "@/components/ToolDetailView";
import { AddToolModal } from "@/components/AddToolModal";
import { AddInspirationModal } from "@/components/AddInspirationModal";
import { InspirationSection } from "@/components/InspirationSection";
import { InspirationListView } from "@/components/InspirationListView";
import { InspirationDetailView } from "@/components/InspirationDetailView";
import { BookSection } from "@/components/BookSection";
import { BookListView } from "@/components/BookListView";
import { BookDetailView } from "@/components/BookDetailView";
import { ScholarshipSection } from "@/components/ScholarshipSection";
import { ScholarshipDetailView } from "@/components/ScholarshipDetailView";
import { EventSection } from "@/components/EventSection";
import { UserLikesView } from "@/components/UserLikesView";
import { UserBookmarksView } from "@/components/UserBookmarksView";
import { PiPersonArmsSpread } from "react-icons/pi";
import { HiOutlineLightBulb } from "react-icons/hi";
import { Plus, Clock, BookOpen, GraduationCap, CalendarDays, MapPin } from "lucide-react";
import { auth, signInWithGoogle } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { getTools, getBooks, getQuotes, getFunFacts, getEvents } from "@/lib/firestore-helpers";
import { Tool as FirestoreTool, Book as FirestoreBook, Quote as FirestoreQuote, FunFact as FirestoreFunFact, Event as FirestoreEvent } from "@/lib/types";

type TabType = "tools" | "inspiration" | "books" | "scholarships" | "events";
type ViewType = "main" | "textToSpeech" | "speechToText" | "typingAssistant" | "toolDetail" | "allQuotes" | "allFacts" | "quoteDetail" | "factDetail" | "booksAndResources" | "childrenBooks" | "bookDetail" | "scholarshipDetail" | "eventDetail" | "userLikes" | "userBookmarks";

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

interface UnderReviewTool {
  id: string;
  title: string;
  description: string;
  category: string;
  submittedAt: Date;
  source?: string;
}

interface UnderReviewInspiration {
  id: string;
  type: string;
  name?: string;
  quote?: string;
  content?: string;
  source?: string;
  submittedAt: Date;
}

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

interface Book {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  coverColor?: string; // Fallback gradient for when image fails
  likes: number;
  comments: number;
  isBookmarked?: boolean;
  description?: string;
  year?: string;
}

interface Scholarship {
  id: string;
  name: string;
  logo: string;
  description: string;
  websiteUrl: string;
  location: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
}

interface Event {
  id: string;
  title: string;
  logo: string;
  date: string;
  location: string;
  likes: number;
  comments: number;
  isBookmarked?: boolean;
}

// Tools are now loaded from Firestore - see useEffect below

// Sample data for Inspiration tab
// Scholarship data
const scholarships: Scholarship[] = [
  {
    id: "s1",
    name: "Joseph James Morelli Legacy Foundation Scholarship",
    logo: "/scholarShips/josephJamesMorelli.webp",
    description: "The Joseph James Morelli Legacy Foundation supports high school and college students with dyslexia who wish to pursue a degree in a Science, Technology, Engineering or Mathematics (STEM) field.",
    websiteUrl: "https://morelli.foundation/",
    location: "USA",
    likes: 42,
    comments: 8,
  },
  {
    id: "s2",
    name: "Karina Eide Memorial College Scholarship",
    logo: "/scholarShips/dyslexicAdvantage.webp",
    description: "($2,500) For college students with dyslexia at 2-to-4-year colleges. No minimum GPA requirement! Students must have demonstrated financial need and dyslexia documentation.",
    websiteUrl: "https://www.dyslexicadvantage.org/karina-eide-awards/",
    location: "USA",
    likes: 35,
    comments: 12,
  },
];

// Scholarship data
const scholarshipData: Scholarship[] = [
  {
    id: "s1",
    name: "Joseph James Morelli Legacy Foundation Scholarship",
    logo: "/scholarShips/josephJamesMorelli.webp",
    description: "The Joseph James Morelli Legacy Foundation supports high school and college students with dyslexia who wish to pursue a degree in a Science, Technology, Engineering or Mathematics (STEM) field.",
    websiteUrl: "https://morelli.foundation/",
    location: "USA",
    likes: 42,
    comments: 8,
  },
  {
    id: "s2",
    name: "Karina Eide Memorial College Scholarship",
    logo: "/scholarShips/dyslexicAdvantage.webp",
    description: "($2,500) For college students with dyslexia at 2-to-4-year colleges. No minimum GPA requirement! Students must have demonstrated financial need and dyslexia documentation.",
    websiteUrl: "https://www.dyslexicadvantage.org/karina-eide-awards/",
    location: "USA",
    likes: 35,
    comments: 12,
  },
];

export function MainApp() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [selectedTab, setSelectedTab] = useState<TabType>("tools");
  const [currentView, setCurrentView] = useState<ViewType>("main");
  const [previousView, setPreviousView] = useState<ViewType>("main");
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [selectedInspiration, setSelectedInspiration] = useState<Quote | FunFact | null>(null);
  const [selectedInspirationType, setSelectedInspirationType] = useState<"quote" | "fact">("quote");
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedScholarship, setSelectedScholarship] = useState<Scholarship | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isToolModalOpen, setIsToolModalOpen] = useState(false);
  const [isInspirationModalOpen, setIsInspirationModalOpen] = useState(false);
  const [underReviewTools, setUnderReviewTools] = useState<UnderReviewTool[]>([]);
  const [underReviewInspirations, setUnderReviewInspirations] = useState<UnderReviewInspiration[]>([]);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [textToSpeechTools, setTextToSpeechTools] = useState<Tool[]>([]);
  const [speechToTextTools, setSpeechToTextTools] = useState<Tool[]>([]);
  const [typingAssistantTools, setTypingAssistantTools] = useState<Tool[]>([]);
  const [isLoadingTools, setIsLoadingTools] = useState(true);
  const [booksAndResources, setBooksAndResources] = useState<Book[]>([]);
  const [childrenBooks, setChildrenBooks] = useState<Book[]>([]);
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [inspirationalQuotes, setInspirationalQuotes] = useState<Quote[]>([]);
  const [funFacts, setFunFacts] = useState<FunFact[]>([]);
  const [isLoadingInspiration, setIsLoadingInspiration] = useState(true);
  const [scholarships, setScholarships] = useState<Scholarship[]>(scholarshipData);
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Load tools from Firestore on mount
  useEffect(() => {
    const loadTools = async () => {
      try {
        setIsLoadingTools(true);
        
        // Load tools by category
        const [textToSpeech, speechToText, typingAssistant] = await Promise.all([
          getTools('textToSpeech'),
          getTools('speechToText'),
          getTools('typingAssistant')
        ]);
        
        // Convert Firestore tools to legacy format for compatibility
        const convertToLegacyFormat = (firestoreTools: FirestoreTool[]): Tool[] => {
          return firestoreTools.map(tool => ({
            id: tool.id,
            title: tool.title,
            icon: tool.icon,
            likes: tool.likes,
            comments: tool.comments,
            isBookmarked: tool.featured,
            description: tool.description,
            source: tool.source
          }));
        };
        
        setTextToSpeechTools(convertToLegacyFormat(textToSpeech));
        setSpeechToTextTools(convertToLegacyFormat(speechToText));
        setTypingAssistantTools(convertToLegacyFormat(typingAssistant));
      } catch (error) {
        console.error('Error loading tools:', error);
        // Fall back to empty arrays if there's an error
        setTextToSpeechTools([]);
        setSpeechToTextTools([]);
        setTypingAssistantTools([]);
      } finally {
        setIsLoadingTools(false);
      }
    };
    
    loadTools();
  }, []);

  // Load books from Firestore on mount
  useEffect(() => {
    const loadBooks = async () => {
      try {
        setIsLoadingBooks(true);
        
        // Load all books from Firestore
        const allBooks = await getBooks();
        
        // Convert Firestore books to legacy format for compatibility
        const convertToLegacyFormat = (firestoreBooks: FirestoreBook[]): Book[] => {
          return firestoreBooks.map(book => ({
            id: book.id,
            title: book.title,
            author: book.author,
            coverImage: book.coverImage,
            coverColor: book.coverColor,
            likes: book.likes,
            comments: book.comments,
            isBookmarked: book.featured,
            description: book.description,
            year: book.year
          }));
        };
        
        // Separate books by category
        // 'recommended', 'research', 'guide', 'memoir' go into booksAndResources
        // 'children' goes into childrenBooks
        const resourceBooks = allBooks.filter(book => 
          book.category === 'recommended' || 
          book.category === 'research' || 
          book.category === 'guide' || 
          book.category === 'memoir'
        );
        const childBooks = allBooks.filter(book => book.category === 'children');
        
        setBooksAndResources(convertToLegacyFormat(resourceBooks));
        setChildrenBooks(convertToLegacyFormat(childBooks));
      } catch (error) {
        console.error('Error loading books:', error);
        // Fall back to empty arrays if there's an error
        setBooksAndResources([]);
        setChildrenBooks([]);
      } finally {
        setIsLoadingBooks(false);
      }
    };
    
    loadBooks();
  }, []);

  // Load quotes and fun facts from Firestore on mount
  useEffect(() => {
    const loadInspiration = async () => {
      try {
        setIsLoadingInspiration(true);
        
        // Load quotes and fun facts
        const [quotesData, factsData] = await Promise.all([
          getQuotes(),
          getFunFacts()
        ]);
        
        // Convert Firestore quotes to legacy format
        const convertQuotesToLegacy = (firestoreQuotes: FirestoreQuote[]): Quote[] => {
          return firestoreQuotes.map(quote => ({
            id: quote.id,
            name: quote.name,
            quote: quote.quote,
            imageUrl: quote.imageUrl,
            source: quote.source,
            likes: quote.likes,
            comments: quote.comments,
            isBookmarked: quote.featured
          }));
        };
        
        // Convert Firestore fun facts to legacy format
        const convertFactsToLegacy = (firestoreFacts: FirestoreFunFact[]): FunFact[] => {
          return firestoreFacts.map(fact => ({
            id: fact.id,
            content: fact.content,
            source: fact.source,
            sourceUrl: fact.sourceUrl,
            imageUrl: fact.imageUrl,
            likes: fact.likes,
            comments: fact.comments,
            isBookmarked: fact.featured
          }));
        };
        
        setInspirationalQuotes(convertQuotesToLegacy(quotesData));
        setFunFacts(convertFactsToLegacy(factsData));
      } catch (error) {
        console.error('Error loading inspiration:', error);
        // Fall back to empty arrays if there's an error
        setInspirationalQuotes([]);
        setFunFacts([]);
      } finally {
        setIsLoadingInspiration(false);
      }
    };
    
    loadInspiration();
  }, []);

  // Load events from Firestore on mount
  useEffect(() => {
    const loadEvents = async () => {
      try {
        setIsLoadingEvents(true);
        
        // Load all events from Firestore
        const allEvents = await getEvents();
        
        // Convert Firestore events to legacy format for compatibility
        const convertToLegacyFormat = (firestoreEvents: FirestoreEvent[]): Event[] => {
          return firestoreEvents.map(event => ({
            id: event.id,
            title: event.title,
            logo: event.logo,
            date: event.date,
            location: event.location,
            likes: event.likes,
            comments: event.comments,
            isBookmarked: event.featured
          }));
        };
        
        setEvents(convertToLegacyFormat(allEvents));
      } catch (error) {
        console.error('Error loading events:', error);
        // Fall back to empty array if there's an error
        setEvents([]);
      } finally {
        setIsLoadingEvents(false);
      }
    };
    
    loadEvents();
  }, []);

  // Initialize tab and view from URL on mount
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "tools" || tab === "inspiration" || tab === "books" || tab === "scholarships" || tab === "events") {
      setSelectedTab(tab);
    }
    
    // Handle detail view from URL
    const view = searchParams.get("view");
    const id = searchParams.get("id");
    
    if (view && id) {
      switch (view) {
        case "tool":
          // Find the tool from all categories
          const allTools = [...textToSpeechTools, ...speechToTextTools, ...typingAssistantTools];
          const tool = allTools.find(t => t.id === id);
          if (tool) {
            setSelectedTool(tool);
            setCurrentView("toolDetail");
          }
          break;
        case "quote":
          const quote = inspirationalQuotes.find(q => q.id === id);
          if (quote) {
            setSelectedInspiration(quote);
            setSelectedInspirationType("quote");
            setCurrentView("quoteDetail");
          }
          break;
        case "fact":
          const fact = funFacts.find(f => f.id === id);
          if (fact) {
            setSelectedInspiration(fact);
            setSelectedInspirationType("fact");
            setCurrentView("factDetail");
          }
          break;
        case "book":
          const allBooks = [...booksAndResources, ...childrenBooks];
          const book = allBooks.find(b => b.id === id);
          if (book) {
            setSelectedBook(book);
            setCurrentView("bookDetail");
          }
          break;
        case "scholarship":
          const scholarship = scholarships.find(s => s.id === id);
          if (scholarship) {
            setSelectedScholarship(scholarship);
            setCurrentView("scholarshipDetail");
          }
          break;
        case "event":
          const event = events.find(e => e.id === id);
          if (event) {
            setSelectedEvent(event);
            setCurrentView("eventDetail");
          }
          break;
      }
    }
  }, [searchParams, textToSpeechTools, speechToTextTools, typingAssistantTools]);

  // Handler for tab changes that updates URL
  const handleTabChange = (tab: TabType) => {
    setSelectedTab(tab);
    router.push(`?tab=${tab}`, { scroll: false });
  };

  const handleViewAll = (view: ViewType) => {
    setPreviousView(currentView);
    setCurrentView(view);
  };

  const handleToolClick = (tool: Tool) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('view', 'tool');
    currentParams.set('id', tool.id);
    router.push(`?${currentParams.toString()}`, { scroll: false });
  };

  const handleQuoteClick = (quote: Quote) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('view', 'quote');
    currentParams.set('id', quote.id);
    router.push(`?${currentParams.toString()}`, { scroll: false });
  };

  const handleFactClick = (fact: FunFact) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('view', 'fact');
    currentParams.set('id', fact.id);
    router.push(`?${currentParams.toString()}`, { scroll: false });
  };

  const handleBookClick = (book: Book) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('view', 'book');
    currentParams.set('id', book.id);
    router.push(`?${currentParams.toString()}`, { scroll: false });
  };

  const handleScholarshipClick = (scholarship: Scholarship) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('view', 'scholarship');
    currentParams.set('id', scholarship.id);
    router.push(`?${currentParams.toString()}`, { scroll: false });
  };

  const handleEventClick = (event: Event) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set('view', 'event');
    currentParams.set('id', event.id);
    router.push(`?${currentParams.toString()}`, { scroll: false });
  };

  const handleBack = () => {
    const currentParams = new URLSearchParams(searchParams.toString());
    
    // Remove detail view parameters
    currentParams.delete('view');
    currentParams.delete('id');
    
    // Update URL and reset state
    router.push(`?${currentParams.toString()}`, { scroll: false });
    
    if (currentView === "toolDetail") {
      setCurrentView(previousView);
      setSelectedTool(null);
    } else if (currentView === "quoteDetail" || currentView === "factDetail") {
      setCurrentView(previousView);
      setSelectedInspiration(null);
    } else if (currentView === "bookDetail") {
      setCurrentView(previousView);
      setSelectedBook(null);
    } else if (currentView === "eventDetail") {
      setCurrentView(previousView);
      setSelectedEvent(null);
    } else {
      setCurrentView("main");
      setPreviousView("main");
    }
  };

  const handleAddTool = (toolData: { title: string; description: string; category: string }) => {
    const newTool: UnderReviewTool = {
      id: Date.now().toString(),
      title: toolData.title,
      description: toolData.description,
      category: toolData.category,
      submittedAt: new Date(),
    };
    setUnderReviewTools([newTool, ...underReviewTools]);
    setIsToolModalOpen(false);
  };

  const handleAddInspiration = (data: { type: string; name?: string; quote?: string; content?: string; source?: string }) => {
    const newInspiration: UnderReviewInspiration = {
      id: Date.now().toString(),
      type: data.type,
      name: data.name,
      quote: data.quote,
      content: data.content,
      source: data.source,
      submittedAt: new Date(),
    };
    setUnderReviewInspirations([newInspiration, ...underReviewInspirations]);
    setIsInspirationModalOpen(false);
  };


  const handleUserItemClick = (item: any, type: string) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    
    // Navigate to the appropriate detail view based on item type
    switch (type) {
      case 'tool':
        currentParams.set('view', 'tool');
        currentParams.set('id', item.id);
        break;
      case 'quote':
        currentParams.set('view', 'quote');
        currentParams.set('id', item.id);
        break;
      case 'funFact':
        currentParams.set('view', 'fact');
        currentParams.set('id', item.id);
        break;
      case 'book':
        currentParams.set('view', 'book');
        currentParams.set('id', item.id);
        break;
      case 'event':
        currentParams.set('view', 'event');
        currentParams.set('id', item.id);
        break;
      default:
        console.warn('Unknown item type:', type);
        return;
    }
    
    router.push(`?${currentParams.toString()}`, { scroll: false });
  };

  // Render the detail view based on currentView
  const renderDetailView = () => {
    switch (currentView) {
      case "textToSpeech":
        return (
          <ToolListView
            title="Text to Speech"
            tools={textToSpeechTools}
            onBack={handleBack}
            onToolClick={handleToolClick}
          />
        );
      case "speechToText":
        return (
          <ToolListView
            title="Speech to Text"
            tools={speechToTextTools}
            onBack={handleBack}
            onToolClick={handleToolClick}
          />
        );
      case "typingAssistant":
        return (
          <ToolListView
            title="Writing Assistant"
            tools={typingAssistantTools}
            onBack={handleBack}
            onToolClick={handleToolClick}
          />
        );
      case "toolDetail":
        return selectedTool ? (
          <ToolDetailView 
            tool={selectedTool} 
            onBack={handleBack} 
            currentUser={currentUser}
            onSignIn={signInWithGoogle}
          />
        ) : null;
      case "allQuotes":
        return (
          <InspirationListView
            title="Inspirational Quotes"
            items={inspirationalQuotes}
            type="quotes"
            onBack={handleBack}
            onItemClick={(item) => handleQuoteClick(item as Quote)}
          />
        );
      case "allFacts":
        return (
          <InspirationListView
            title="Fun Facts"
            items={funFacts}
            type="facts"
            onBack={handleBack}
            onItemClick={(item) => handleFactClick(item as FunFact)}
          />
        );
      case "quoteDetail":
      case "factDetail":
        return selectedInspiration ? (
          <InspirationDetailView
            item={selectedInspiration}
            type={selectedInspirationType}
            onBack={handleBack}
            currentUser={currentUser}
            onSignIn={signInWithGoogle}
          />
        ) : null;
      case "booksAndResources":
        return (
          <BookListView
            title="Books & Resources"
            books={booksAndResources}
            onBack={handleBack}
            onBookClick={handleBookClick}
          />
        );
      case "childrenBooks":
        return (
          <BookListView
            title="Books for Children"
            books={childrenBooks}
            onBack={handleBack}
            onBookClick={handleBookClick}
          />
        );
      case "bookDetail":
        return selectedBook ? (
          <BookDetailView 
            book={selectedBook} 
            onBack={handleBack}
            currentUser={currentUser}
            onSignIn={signInWithGoogle}
          />
        ) : null;
      case "scholarshipDetail":
        return selectedScholarship ? (
          <ScholarshipDetailView 
            scholarship={selectedScholarship} 
            onBack={handleBack}
            currentUser={currentUser}
            onSignIn={signInWithGoogle}
          />
        ) : null;
      case "eventDetail":
        return selectedEvent ? (
          <div className="min-h-screen bg-[#F3F4F7] pb-16">
            <div className="bg-white pt-[max(1rem,env(safe-area-inset-top))] sticky top-0 z-40 border-b">
              <div className="flex items-center justify-between px-4 py-3 h-[58px]">
                <button onClick={handleBack} className="text-gray-600 hover:text-gray-900">
                  ← Back
                </button>
                <h1 className="text-[14px] font-semibold text-gray-900">{selectedEvent.title}</h1>
                <div className="w-10"></div>
              </div>
            </div>
            <div className="p-4">
              <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0 w-16 h-16 rounded-lg flex items-center justify-center overflow-hidden bg-gray-100">
                    <img src={selectedEvent.logo} alt={selectedEvent.title} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">{selectedEvent.title}</h2>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-700">{selectedEvent.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-700">{selectedEvent.location}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null;
      case "userLikes":
        return currentUser ? (
          <UserLikesView 
            onBack={handleBack}
            currentUser={currentUser}
            onItemClick={handleUserItemClick}
          />
        ) : null;
      case "userBookmarks":
        return currentUser ? (
          <UserBookmarksView 
            onBack={handleBack}
            currentUser={currentUser}
            onItemClick={handleUserItemClick}
          />
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F7] relative overflow-hidden">
      {/* Main View */}
      <div
        className={`absolute inset-0 overflow-y-auto pb-16 transition-transform duration-300 ease-in-out ${
          currentView !== "main" ? "-translate-x-full" : "translate-x-0"
        }`}
      >
        <Navbar 
          title="Dyslexia.Review" 
          showOnLanding={true} 
        />

        {/* Tab Navigation */}
        <nav className="bg-white border-b sticky top-[74px] supports-[padding:max(0px)]:top-[calc(env(safe-area-inset-top)+58px)] z-40" style={{ top: 'max(74px, calc(env(safe-area-inset-top) + 58px))' }}>
          {/* <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2 flex-1">
              {/* Circular Plus Button */}
              {/* <Button
                size="icon"
                variant="ghost"
                className="rounded-full h-10 w-10 bg-gray-200 hover:bg-gray-300"
                onClick={() => {
                  if (selectedTab === "tools") {
                    setIsToolModalOpen(true);
                  } else if (selectedTab === "inspiration") {
                    setIsInspirationModalOpen(true);
                  }
                  // Books tab doesn't have an add modal yet
                }}
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </div> */}

          {/* Navigation Items */}
          <div className="flex items-start px-4 pb-4 gap-3">
            {/* Tools Tab */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() => handleTabChange("tools")}
                className={`h-[48px] w-12 flex items-center justify-center rounded-[16px] transition-colors ${
                  selectedTab === "tools" ? "bg-black" : "bg-[#F2F2F5]"
                }`}
              >
                <PiPersonArmsSpread
                  className={`h-[26px] w-[26px] ${
                    selectedTab === "tools" ? "text-white" : "text-black"
                  }`}
                />
              </button>
              <span
                className={`text-sm ${
                  selectedTab === "tools" ? "font-semibold" : ""
                }`}
              >
                Tools
              </span>
            </div>

            {/* Inspiration Tab */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() => handleTabChange("inspiration")}
                className={`h-12 w-12 flex items-center justify-center rounded-[16px] transition-colors ${
                  selectedTab === "inspiration" ? "bg-black" : "bg-[#F2F2F5]"
                }`}
              >
                <HiOutlineLightBulb
                  className={`h-[26px] w-[26px] ${
                    selectedTab === "inspiration" ? "text-white" : "text-black"
                  }`}
                />
              </button>
              <span
                className={`text-sm ${
                  selectedTab === "inspiration" ? "font-semibold" : ""
                }`}
              >
                Inspiration
              </span>
            </div>

            {/* Books Tab */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() => handleTabChange("books")}
                className={`h-12 w-12 flex items-center justify-center rounded-[16px] transition-colors ${
                  selectedTab === "books" ? "bg-black" : "bg-[#F2F2F5]"
                }`}
              >
                <BookOpen
                  className={`h-[26px] w-[26px] ${
                    selectedTab === "books" ? "text-white" : "text-black"
                  }`}
                />
              </button>
              <span
                className={`text-sm ${
                  selectedTab === "books" ? "font-semibold" : ""
                }`}
              >
                Books
              </span>
            </div>

            {/* Scholarships Tab */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() => handleTabChange("scholarships")}
                className={`h-12 w-12 flex items-center justify-center rounded-[16px] transition-colors ${
                  selectedTab === "scholarships" ? "bg-black" : "bg-[#F2F2F5]"
                }`}
              >
                <GraduationCap
                  className={`h-[26px] w-[26px] ${
                    selectedTab === "scholarships" ? "text-white" : "text-black"
                  }`}
                />
              </button>
              <span
                className={`text-sm ${
                  selectedTab === "scholarships" ? "font-semibold" : ""
                }`}
              >
                Scholarships
              </span>
            </div>

            {/* Events Tab */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={() => handleTabChange("events")}
                className={`h-12 w-12 flex items-center justify-center rounded-[16px] transition-colors ${
                  selectedTab === "events" ? "bg-black" : "bg-[#F2F2F5]"
                }`}
              >
                <CalendarDays
                  className={`h-[26px] w-[26px] ${
                    selectedTab === "events" ? "text-white" : "text-black"
                  }`}
                />
              </button>
              <span
                className={`text-sm ${
                  selectedTab === "events" ? "font-semibold" : ""
                }`}
              >
                Events
              </span>
            </div>
          </div>
        </nav>

        {/* Body Content */}
        <main className="p-4 pt-6">
          {selectedTab === "tools" && (
            <div>
              {/* Under Review Section */}
              {underReviewTools.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Under Review</h2>
                  <div className="space-y-3">
                    {underReviewTools.map((tool) => (
                      <div
                        key={tool.id}
                        className="bg-white rounded-xl p-4 border border-gray-100"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-base font-semibold text-gray-900">{tool.title}</h3>
                              <span className="px-2 py-1 text-xs font-medium text-amber-700 bg-amber-50 rounded-full flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Under Review
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{tool.description}</p>
                            {tool.source && (
                              <p className="text-xs text-gray-500 mb-1">
                                Source: {tool.source.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0].replace(/\.com$/i, '')}
                              </p>
                            )}
                            <span className="text-xs text-gray-500">Category: {tool.category}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Loading State */}
              {isLoadingTools ? (
                <div className="space-y-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-8 animate-pulse"></div>
                      </div>
                      <div className="-mx-4 overflow-x-auto scrollbar-hide">
                        <div className="grid grid-rows-2 grid-flow-col gap-2 pb-2 px-4">
                          {[1, 2, 3, 4].map((j) => (
                            <div key={j} className="flex-shrink-0 w-[300px] bg-white rounded-xl p-4 border border-gray-100">
                              <div className="flex gap-3 items-center">
                                <div className="flex-shrink-0 w-16 h-16 bg-gray-200 rounded-xl animate-pulse"></div>
                                <div className="flex-1">
                                  <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
                                  <div className="flex gap-2">
                                    <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                                    <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                                    <div className="h-6 bg-gray-200 rounded w-8 animate-pulse"></div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <ToolSection
                    title="Text to Speech"
                    tools={textToSpeechTools}
                    onViewAll={() => handleViewAll("textToSpeech")}
                    onToolClick={handleToolClick}
                    currentUser={currentUser}
                    onSignInRequired={signInWithGoogle}
                  />
                  <ToolSection
                    title="Speech to Text"
                    tools={speechToTextTools}
                    onViewAll={() => handleViewAll("speechToText")}
                    onToolClick={handleToolClick}
                    currentUser={currentUser}
                    onSignInRequired={signInWithGoogle}
                  />
                  <ToolSection
                    title="Writing Assistant"
                    tools={typingAssistantTools}
                    onViewAll={() => handleViewAll("typingAssistant")}
                    onToolClick={handleToolClick}
                    currentUser={currentUser}
                    onSignInRequired={signInWithGoogle}
                  />
                </>
              )}
            </div>
          )}
          {selectedTab === "inspiration" && (
            <div>
              {/* Under Review Section */}
              {underReviewInspirations.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Under Review</h2>
                  <div className="space-y-3">
                    {underReviewInspirations.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white rounded-xl p-4 border border-gray-100"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-base font-semibold text-gray-900">
                                {item.type === "Quote" ? item.name : "Fun Fact"}
                              </h3>
                              <span className="px-2 py-1 text-xs font-medium text-amber-700 bg-amber-50 rounded-full flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Under Review
                              </span>
                            </div>
                            {item.type === "Quote" ? (
                              <p className="text-sm text-gray-600 italic">"{item.quote}"</p>
                            ) : (
                              <>
                                <p className="text-sm text-gray-600 mb-2">{item.content}</p>
                                <span className="text-xs text-gray-500">Source: {item.source}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <InspirationSection 
                quotes={inspirationalQuotes} 
                funFacts={funFacts}
                onViewAllQuotes={() => handleViewAll("allQuotes")}
                onViewAllFacts={() => handleViewAll("allFacts")}
                onQuoteClick={handleQuoteClick}
                onFactClick={handleFactClick}
                currentUser={currentUser}
                onSignInRequired={signInWithGoogle}
              />
            </div>
          )}
          {selectedTab === "books" && (
            <div>
              <BookSection
                title="Books & Resources"
                books={booksAndResources}
                onViewAll={() => handleViewAll("booksAndResources")}
                onBookClick={handleBookClick}
                currentUser={currentUser}
                onSignInRequired={signInWithGoogle}
              />
              <BookSection
                title="Books for Children"
                books={childrenBooks}
                onViewAll={() => handleViewAll("childrenBooks")}
                onBookClick={handleBookClick}
                currentUser={currentUser}
                onSignInRequired={signInWithGoogle}
              />
            </div>
          )}
          {selectedTab === "scholarships" && (
            <div>
              <ScholarshipSection 
                scholarships={scholarships}
                onScholarshipClick={handleScholarshipClick}
                currentUser={currentUser}
                onSignInRequired={signInWithGoogle}
              />
            </div>
          )}
          {selectedTab === "events" && (
            <div>
              {isLoadingEvents ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="bg-white rounded-xl p-5 border border-gray-100">
                      <div className="flex gap-3 mb-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-1/3 animate-pulse"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EventSection 
                  events={events}
                  onEventClick={handleEventClick}
                  currentUser={currentUser}
                  onSignInRequired={signInWithGoogle}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Detail View - Slides in from right */}
      <div
        className={`absolute inset-0 overflow-y-auto pb-16 transition-transform duration-300 ease-in-out ${
          currentView !== "main" ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {renderDetailView()}
      </div>

      {/* Add Tool Modal */}
      <AddToolModal
        isOpen={isToolModalOpen}
        onClose={() => setIsToolModalOpen(false)}
        onSubmit={handleAddTool}
      />

      {/* Add Inspiration Modal */}
      <AddInspirationModal
        isOpen={isInspirationModalOpen}
        onClose={() => setIsInspirationModalOpen(false)}
        onSubmit={handleAddInspiration}
      />
    </div>
  );
}


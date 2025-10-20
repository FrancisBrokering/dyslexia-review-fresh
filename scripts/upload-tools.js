const { initializeApp } = require("firebase/app");
const {
  getFirestore,
  collection,
  addDoc,
  Timestamp,
} = require("firebase/firestore");
const https = require("https");
const http = require("http");

// Your actual Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBWstaUBHxxt2oJ5IJaZRa2XjUsCbFDoTs",
  authDomain: "dyslexia-review.firebaseapp.com",
  projectId: "dyslexia-review",
  storageBucket: "dyslexia-review.firebasestorage.app",
  messagingSenderId: "1055941752865",
  appId: "1:1055941752865:web:58ebfd2c7748937ac18b60",
  measurementId: "G-GPH2FWMXBZ",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Helper function to fetch HTML content
function fetchHTML(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : http;
    protocol
      .get(
        url,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
          },
        },
        (res) => {
          let data = "";
          res.on("data", (chunk) => {
            data += chunk;
          });
          res.on("end", () => resolve(data));
        }
      )
      .on("error", reject);
  });
}

// Helper function to extract metadata from HTML
function extractMetadata(html, url) {
  const metadata = {
    description: "",
    icon: "",
  };

  // Extract description (try multiple meta tags)
  const ogDescMatch = html.match(
    /<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i
  );
  const metaDescMatch = html.match(
    /<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i
  );

  if (ogDescMatch) {
    metadata.description = ogDescMatch[1];
  } else if (metaDescMatch) {
    metadata.description = metaDescMatch[1];
  }

  // Default to placeholder - user will upload custom icons manually
  metadata.icon = "/default.svg";

  return metadata;
}

// Tools data - Add your new tools here!
const toolsData = [
  {
    title: "Speechify",
    description:
      "Speechify is a mobile, Chrome extension, and desktop app that reads text aloud using a computer-generated text-to-speech voice. The app also uses optical character recognition technology to turn physical books or printed text into audio which can be played in the user's voice or in that of a celebrity.",
    source: "https://en.wikipedia.org/wiki/Speechify",
    icon: "/tools/speechify.png", // Store icon in public/tools/
    websiteUrl: "https://speechify.com",
    category: "textToSpeech",
    platforms: ["Web", "iOS", "Android", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free tier available, Premium $139/year",
    },
    tags: ["text-to-speech", "reading", "accessibility", "audio"],
    featured: true,
  },
  {
    title: "Bookshare",
    description:
      "Bookshare is an online library of accessible ebooks for people with print disabilities, such as visual impairment, severe dyslexia, and cerebral palsy.",
    source: "https://en.wikipedia.org/wiki/Bookshare",
    icon: "/tools/bookshare.png",
    websiteUrl: "https://www.bookshare.org",
    category: "textToSpeech",
    platforms: ["Web", "iOS", "Android"],
    pricing: {
      type: "free",
      price: "Free for qualified individuals",
    },
    tags: ["audiobooks", "reading", "accessibility", "education"],
    featured: true,
  },
  {
    title: "Read&Write",
    description:
      "Read&Write literacy support provides personalized help to make documents, web pages and common file types more accessible. Features include reading text aloud, understanding unfamiliar words, research support, and more to help with everyday tasks.",
    source: "https://www.texthelp.com/products/read-and-write-education/",
    icon: "/tools/read-write.png",
    websiteUrl: "https://www.texthelp.com/en-us/products/read-write/",
    category: "textToSpeech",
    platforms: ["Web", "Windows", "Mac", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free tier available, Premium pricing available",
    },
    tags: [
      "text-to-speech",
      "reading",
      "writing",
      "accessibility",
      "education",
    ],
    featured: true,
  },
  {
    title: "NaturalReader",
    description:
      "NaturalReader converts any text, PDF, image, webpage and physical book into natural-sounding audio featuring the newest and highest AI voice technology.",
    source: "https://www.naturalreaders.com/webapp.html",
    icon: "/tools/natural-reader.png",
    websiteUrl: "https://www.naturalreaders.com/webapp.html",
    category: "textToSpeech",
    platforms: ["Web", "iOS", "Android", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free tier available, Plus $20.90/month or $119/year",
    },
    tags: [
      "text-to-speech",
      "reading",
      "accessibility",
      "audio",
      "AI voices",
      "OCR",
    ],
    featured: true,
  },
  {
    title: "Voice Dream",
    description:
      "Join millions of users and listen to PDFs, textbooks, emails, docs, articles, and more! Supports both iOS and Mac",
    source: "https://www.voicedream.com/",
    icon: "/tools/voice-dream.png",
    websiteUrl: "https://www.voicedream.com/",
    category: "textToSpeech",
    platforms: ["iOS", "Mac"],
    pricing: {
      type: "paid",
      price: "Premium app with one-time purchase",
    },
    tags: [
      "text-to-speech",
      "reading",
      "accessibility",
      "education",
      "offline",
      "dyslexia",
    ],
    featured: true,
  },
  // Speech to Text Tools
  {
    title: "VoiceOS",
    description:
      "Speak Your Thoughts Edit with Voice and AI. No reading or typing required. A dictation tool that works with any app.",
    source: "https://voiceos.com/",
    icon: "/tools/voice-os.png",
    websiteUrl: "https://voiceos.com/",
    category: "textToSpeech",
    platforms: ["Web", "iOS", "Android", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free tier available",
    },
    tags: [
      "text-to-speech",
      "voice",
      "AI",
      "dictation",
      "accessibility",
      "multimodal",
    ],
    featured: true,
  },
  {
    title: "VoiceOS",
    description:
      "Speak Your Thoughts Edit with Voice and AI. No reading or typing required. A dictation tool that works with any app.",
    source: "https://voiceos.com/",
    icon: "/tools/voice-os.png",
    websiteUrl: "https://voiceos.com/",
    category: "speechToText",
    platforms: ["Web", "iOS", "Android", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free tier available",
    },
    tags: [
      "speech-to-text",
      "voice",
      "AI",
      "dictation",
      "accessibility",
      "multimodal",
    ],
    featured: true,
  },
  {
    title: "VoiceOS",
    description:
      "Speak Your Thoughts Edit with Voice and AI. No reading or typing required. A dictation tool that works with any app.",
    source: "https://voiceos.com/",
    icon: "/tools/voice-os.png",
    websiteUrl: "https://voiceos.com/",
    category: "typingAssistant",
    platforms: ["Web", "iOS", "Android", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free tier available",
    },
    tags: [
      "writing",
      "voice",
      "AI",
      "dictation",
      "accessibility",
      "multimodal",
    ],
    featured: true,
  },
  {
    title: "Otter.ai",
    description:
      "Get live transcripts, automated summaries, action items, advanced AI templates, and use AI Chat to get answers from your meetings. That's how you meet smarter, not harder.",
    source: "https://otter.ai/",
    icon: "/tools/otter.png",
    websiteUrl: "https://otter.ai/",
    category: "speechToText",
    platforms: ["Web", "iOS", "Android", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free plan available, Business from $19.99/month per user",
    },
    tags: [
      "speech-to-text",
      "transcription",
      "meetings",
      "AI",
      "collaboration",
      "summaries",
    ],
    featured: true,
  },
  {
    title: "Dragon NaturallySpeaking",
    description:
      "Dragon's powerful dictation solutions empower you to create mission‑critical documentation with speed, detail, and accuracy.",
    source: "https://www.nuance.com/",
    icon: "/tools/dargon.png",
    websiteUrl: "https://www.nuance.com/",
    category: "speechToText",
    platforms: ["Windows", "Mac"],
    pricing: {
      type: "paid",
      price: "One-time purchase or subscription",
    },
    tags: [
      "speech-to-text",
      "dictation",
      "professional",
      "accuracy",
      "productivity",
    ],
    featured: true,
  },
  {
    title: "Speechnotes",
    description:
      "Take notes with your voice for free, or automatically transcribe audio & video recordings. Amazingly accurate, secure & blazing fast.",
    source: "https://speechnotes.co/",
    icon: "/tools/speech-notes.png",
    websiteUrl: "https://speechnotes.co/",
    category: "speechToText",
    platforms: ["Web", "Android", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free with premium features available",
    },
    tags: [
      "speech-to-text",
      "notes",
      "transcription",
      "voice",
      "accessibility",
      "free",
    ],
    featured: true,
  },
  // Writing Assistant Tools
  {
    title: "Grammarly",
    description:
      "Work with an AI partner that helps turn your thoughts into writing that's clear, credible, and impossible to ignore.",
    source: "https://www.grammarly.com/",
    icon: "/tools/grammarly.png",
    websiteUrl: "https://www.grammarly.com/",
    category: "typingAssistant",
    platforms: ["Web", "Windows", "Mac", "iOS", "Android", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free plan available, Premium from $12/month",
    },
    tags: [
      "grammar",
      "writing",
      "editing",
      "AI",
      "spell-check",
      "clarity",
    ],
    featured: true,
  },
  {
    title: "ProWritingAid",
    description:
      "ProWritingAid is the essential toolkit for storytellers, helping over 4 million writers craft their stories and bring them to life.",
    source: "https://prowritingaid.com/",
    icon: "/tools/pro-writing-aid.png",
    websiteUrl: "https://prowritingaid.com/",
    category: "typingAssistant",
    platforms: ["Web", "Windows", "Mac", "Chrome Extension"],
    pricing: {
      type: "freemium",
      price: "Free plan available, Premium from $10/month",
    },
    tags: [
      "writing",
      "editing",
      "grammar",
      "style",
      "storytelling",
      "proofreading",
    ],
    featured: true,
  },
  {
    title: "Hemingway Editor",
    description:
      "Hemingway makes your writing bold and clear. Put in text and see where you can simplify your prose.",
    source: "https://hemingwayapp.com/",
    icon: "/tools/hemingway-editor .png",
    websiteUrl: "https://hemingwayapp.com/",
    category: "typingAssistant",
    platforms: ["Web", "Windows", "Mac"],
    pricing: {
      type: "freemium",
      price: "Free web version, Desktop app $19.99 one-time",
    },
    tags: [
      "writing",
      "editing",
      "readability",
      "clarity",
      "simplicity",
    ],
    featured: true,
  },
  {
    title: "PaperRater",
    description:
      "Proofread your writing with PaperRater's free online grammar and plagiarism checkers.",
    source: "https://www.paperrater.com/",
    icon: "/tools/paper-rater.png",
    websiteUrl: "https://www.paperrater.com/",
    category: "typingAssistant",
    platforms: ["Web"],
    pricing: {
      type: "freemium",
      price: "Free plan available, Premium from $11.21/month",
    },
    tags: [
      "grammar",
      "proofreading",
      "plagiarism",
      "editing",
      "education",
    ],
    featured: true,
  },

  // To add a new tool, copy this template:
  /*
  {
    title: "Tool Name",
    description: "Write a clear, helpful description here",
    icon: "/tools/tool-name.png",
    websiteUrl: "https://example.com",
    category: "textToSpeech", // or "speechToText", "typingAssistant", "other"
    platforms: ["Web", "iOS", "Android"],
    pricing: {
      type: "free", // or "freemium", "paid", "subscription"
      price: "Details about pricing"
    },
    tags: ["tag1", "tag2", "tag3"],
    featured: false
  },
  */
];

async function fetchAndUploadTools() {
  console.log("🚀 Fetching metadata and uploading tools to Firestore...\n");
  console.log("Project:", firebaseConfig.projectId);
  console.log("Total tools to upload:", toolsData.length);
  console.log("=".repeat(60) + "\n");

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < toolsData.length; i++) {
    const toolData = toolsData[i];
    try {
      console.log(`[${i + 1}/${toolsData.length}] ${toolData.title}`);
      console.log(
        `   📝 Description: ${toolData.description.substring(0, 60)}...`
      );
      console.log(`   🎨 Icon: ${toolData.icon}`);

      // Create the tool object using the data you defined
      const tool = {
        title: toolData.title,
        description: toolData.description,
        source: toolData.source,
        icon: toolData.icon,
        websiteUrl: toolData.websiteUrl,
        category: toolData.category,
        tags: toolData.tags,
        platforms: toolData.platforms,
        pricing: toolData.pricing,
        likes: 0,
        comments: 0,
        bookmarks: 0,
        views: 0,
        submittedBy: "system",
        status: "active",
        featured: toolData.featured,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(collection(db, "tools"), tool);
      console.log(`   ✅ Added to Firestore with ID: ${docRef.id}\n`);
      successCount++;
    } catch (error) {
      console.error(`   ❌ Failed: ${error.message}\n`);
      failCount++;
    }
  }

  console.log("=".repeat(60));
  console.log(
    `✅ Successfully uploaded: ${successCount}/${toolsData.length} tools`
  );
  if (failCount > 0) {
    console.log(`❌ Failed: ${failCount} tools`);
  }
  console.log("=".repeat(60));

  process.exit(failCount > 0 ? 1 : 0);
}

fetchAndUploadTools().catch((error) => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});

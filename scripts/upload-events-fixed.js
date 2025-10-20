const { initializeApp } = require("firebase/app");
const { getFirestore, collection, addDoc, Timestamp } = require("firebase/firestore");

// Your actual Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBWstaUBHxxt2oJ5IJaZRa2XjUsCbFDoTs",
  authDomain: "dyslexia-review.firebaseapp.com",
  projectId: "dyslexia-review",
  storageBucket: "dyslexia-review.firebasestorage.app",
  messagingSenderId: "1055941752865",
  appId: "1:1055941752865:web:58ebfd2c7748937ac18b60",
  measurementId: "G-GPH2FWMXBZ"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const events = [
  {
    title: "DyslexiaCon, IDA Annual READING, LITERACY & LEARNING CONFERENCE",
    logo: "/events/dyslexiaCon.png",
    date: "October 23-25, 2025",
    location: "Atlanta, GA & Virtual on-demand",
    description: "Get ready to be part of the premier event in dyslexia education and advocacy at DyslexiaCon 25! Join us for three days of insightful sessions, dynamic speakers, and innovative discussions designed to equip attendees with practical strategies and the latest research.",
    websiteUrl: "https://dyslexiacon.org/",
    status: "active",
    featured: true,
    likes: 156,
    comments: 0,
    bookmarks: 0,
    views: 450,
    submittedBy: "system",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  },
  {
    title: "Region 4 Dyslexia Conference",
    logo: "/events/region.png",
    date: "December 4, 2025",
    location: "Houston, Texas",
    description: "Join educators, specialists, and advocates for a comprehensive conference focused on dyslexia education and support strategies.",
    websiteUrl: "https://esc4.net/event/dyslexia-conference-2025/",
    status: "active",
    featured: true,
    likes: 98,
    comments: 0,
    bookmarks: 0,
    views: 320,
    submittedBy: "system",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  },
  {
    title: "DTI's Annual Dyslexia Virtual Conference",
    logo: "/events/dti.png",
    date: "February 23 – March 20, 2026",
    location: "Online",
    description: "A comprehensive virtual conference bringing together experts, educators, and families to explore the latest in dyslexia research, intervention strategies, and support systems.",
    websiteUrl: "https://www.dyslexiatraininginstitute.org/conference/",
    status: "active",
    featured: true,
    likes: 142,
    comments: 0,
    bookmarks: 0,
    views: 380,
    submittedBy: "system",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  },
  {
    title: "IDALA'S Annual Conference, Language & Learning",
    logo: "/events/idala.png",
    date: "March 7, 2026",
    location: "Los Angeles, California",
    description: "The International Dyslexia Association of Los Angeles presents its annual conference focusing on language development and learning strategies for individuals with dyslexia.",
    websiteUrl: "https://www.dyslexiala.org/annual-conference",
    status: "active",
    featured: true,
    likes: 87,
    comments: 0,
    bookmarks: 0,
    views: 290,
    submittedBy: "system",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  },
  {
    title: "Plain Talk About Dyslexia Summit",
    logo: "/events/plainTalk.png",
    date: "March 11-13, 2026",
    location: "New Orleans, LA",
    description: "Plain Talk About Literacy and Learning is heralded as the nation's premier literacy institute, providing evidence-based reading research and strategies for those who teach all ages and grade levels.",
    websiteUrl: "https://www.mycll.org/plain-talk",
    status: "active",
    featured: true,
    likes: 124,
    comments: 0,
    bookmarks: 0,
    views: 340,
    submittedBy: "system",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  }
];

async function uploadEvents() {
  console.log("🚀 Uploading events to Firestore...\n");
  console.log("Project:", firebaseConfig.projectId);
  console.log("Total events to upload:", events.length);
  console.log("=".repeat(60) + "\n");
  
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    try {
      const title = event.title.length > 60 ? event.title.substring(0, 60) + "..." : event.title;
      console.log(`[${i+1}/${events.length}] ${title}`);
      
      const docRef = await addDoc(collection(db, "events"), event);
      console.log(`   ✅ Added with ID: ${docRef.id}\n`);
      successCount++;
      
    } catch (error) {
      console.error(`   ❌ Failed: ${error.message}\n`);
      failCount++;
    }
  }
  
  console.log("=".repeat(60));
  console.log(`✅ Successfully uploaded: ${successCount}/${events.length} events`);
  if (failCount > 0) {
    console.log(`❌ Failed: ${failCount} events`);
  }
  console.log("=".repeat(60));
  
  process.exit(failCount > 0 ? 1 : 0);
}

uploadEvents().catch((error) => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});


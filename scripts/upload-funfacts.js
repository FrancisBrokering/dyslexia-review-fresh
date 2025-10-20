const { initializeApp } = require("firebase/app");
const {
  getFirestore,
  collection,
  addDoc,
  Timestamp,
} = require("firebase/firestore");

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

// Fun Facts data
const funFactsData = [
  {
    content: "75% of dyslexics are above average at Visualizing.",
    source: "Made By Dyslexia - Employ Dyslexia Guide",
    sourceUrl: "https://www.madebydyslexia.org/wp-content/uploads/Employ-Dyslexia-Guide.pdf",
    imageUrl: "/funFacts/1.png",
    category: "Strengths",
    tags: ["visualization", "strengths", "statistics"],
    featured: true,
  },
  {
    content: "84% of dyslexics are above average at Imagining",
    source: "Made By Dyslexia - Employ Dyslexia Guide",
    sourceUrl: "https://www.madebydyslexia.org/wp-content/uploads/Employ-Dyslexia-Guide.pdf",
    imageUrl: "/funFacts/2.png",
    category: "Strengths",
    tags: ["imagination", "strengths", "statistics"],
    featured: true,
  },
  {
    content: "80% of dyslexics are above average at Connecting.",
    source: "Made By Dyslexia - Employ Dyslexia Guide",
    sourceUrl: "https://www.madebydyslexia.org/wp-content/uploads/Employ-Dyslexia-Guide.pdf",
    imageUrl: "/funFacts/3.png",
    category: "Strengths",
    tags: ["connecting", "strengths", "statistics"],
    featured: true,
  },
  {
    content: "Dyslexia is also very common, affecting 20 percent of the population.",
    source: "The Yale Center for Dyslexia and Creativity",
    sourceUrl: "https://dyslexia.yale.edu/",
    imageUrl: "/funFacts/4.png",
    category: "Awareness",
    tags: ["statistics", "prevalence", "awareness"],
    featured: true,
  },
  {
    content: "When you have dyslexia you read this normally without realizing the words are mixed up",
    source: "Dyslexia awareness",
    sourceUrl: "",
    imageUrl: "/funFacts/5.png",
    category: "Understanding",
    tags: ["reading", "awareness", "understanding"],
    featured: true,
  },
];

async function uploadFunFacts() {
  console.log("🚀 Uploading fun facts to Firestore...\n");
  console.log("Project:", firebaseConfig.projectId);
  console.log("Total fun facts to upload:", funFactsData.length);
  console.log("=".repeat(60) + "\n");

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < funFactsData.length; i++) {
    const factData = funFactsData[i];
    try {
      console.log(`[${i + 1}/${funFactsData.length}] ${factData.content.substring(0, 50)}...`);
      console.log(`   📝 Source: ${factData.source}`);
      console.log(`   🎨 Image: ${factData.imageUrl}`);

      // Create the fun fact object matching the FunFact interface
      const funFact = {
        content: factData.content,
        source: factData.source,
        sourceUrl: factData.sourceUrl,
        imageUrl: factData.imageUrl,
        category: factData.category,
        tags: factData.tags,
        likes: 0,
        comments: 0,
        bookmarks: 0,
        views: 0,
        submittedBy: "system",
        status: "active",
        featured: factData.featured,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(collection(db, "funFacts"), funFact);
      console.log(`   ✅ Added to Firestore with ID: ${docRef.id}\n`);
      successCount++;
    } catch (error) {
      console.error(`   ❌ Failed: ${error.message}\n`);
      failCount++;
    }
  }

  console.log("=".repeat(60));
  console.log(
    `✅ Successfully uploaded: ${successCount}/${funFactsData.length} fun facts`
  );
  if (failCount > 0) {
    console.log(`❌ Failed: ${failCount} fun facts`);
  }
  console.log("=".repeat(60));

  process.exit(failCount > 0 ? 1 : 0);
}

uploadFunFacts().catch((error) => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});


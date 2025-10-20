const { initializeApp } = require("firebase/app");
const {
  getFirestore,
  collection,
  getDocs,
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

async function listFunFacts() {
  console.log("🔍 Listing all fun facts in Firestore...\n");
  console.log("=".repeat(60));

  try {
    const querySnapshot = await getDocs(collection(db, "funFacts"));
    
    console.log(`Total fun facts found: ${querySnapshot.size}\n`);
    
    let index = 0;
    querySnapshot.forEach((doc) => {
      index++;
      const data = doc.data();
      console.log(`[${index}] ID: ${doc.id}`);
      console.log(`    Content: ${data.content ? data.content.substring(0, 60) + '...' : 'MISSING'}`);
      console.log(`    Source: ${data.source || 'MISSING'}`);
      console.log(`    Image: ${data.imageUrl || 'N/A'}`);
      console.log(`    Created: ${data.createdAt?.toDate().toISOString() || 'N/A'}`);
      console.log();
    });
    
    console.log("=".repeat(60));
    
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
  
  process.exit(0);
}

listFunFacts();


const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs, doc, updateDoc } = require("firebase/firestore");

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

// Map of tool titles to their proper descriptions
const toolDescriptions = {
  "Speechify": "Listen to PDFs, books, docs, websites – anything you read. Over 500,000+ 5-star reviews. Turn any text into natural-sounding speech with AI-powered voices.",
  
  "Bookshare": "Bookshare is an online library of accessible ebooks for people with reading barriers. Get unlimited access to tens of thousands of books in audio and customizable text formats for qualified individuals.",
  
  "Read&Write": "Read&Write literacy support provides personalized help to make documents, web pages and common file types more accessible. Features include reading text aloud, understanding unfamiliar words, research support, and more to help with everyday tasks."
};

async function updateToolDescriptions() {
  console.log("🔄 Updating tool descriptions...\n");
  console.log("Project:", firebaseConfig.projectId);
  console.log("=".repeat(60) + "\n");
  
  let successCount = 0;
  let failCount = 0;
  let skippedCount = 0;
  
  try {
    // Get all tools
    const toolsSnapshot = await getDocs(collection(db, "tools"));
    console.log(`Found ${toolsSnapshot.size} tools\n`);
    
    for (const toolDoc of toolsSnapshot.docs) {
      const toolData = toolDoc.data();
      const toolTitle = toolData.title;
      
      try {
        console.log(`📝 Processing: ${toolTitle}`);
        console.log(`   Current: ${toolData.description?.substring(0, 60)}...`);
        
        // Check if we have a description for this tool
        const newDescription = toolDescriptions[toolTitle];
        
        if (newDescription) {
          // Update the tool document
          await updateDoc(doc(db, "tools", toolDoc.id), {
            description: newDescription
          });
          
          console.log(`   ✅ Updated to: ${newDescription.substring(0, 60)}...`);
          console.log(`   📋 Document ID: ${toolDoc.id}\n`);
          successCount++;
        } else {
          console.log(`   ⚠️  No description defined in script, skipping`);
          console.log(`   💡 Add "${toolTitle}": "Your description" to toolDescriptions\n`);
          skippedCount++;
        }
        
      } catch (error) {
        console.error(`   ❌ Failed: ${error.message}\n`);
        failCount++;
      }
    }
    
    console.log("=".repeat(60));
    console.log(`✅ Successfully updated: ${successCount} tools`);
    if (skippedCount > 0) {
      console.log(`⚠️  Skipped: ${skippedCount} tools (no description defined)`);
    }
    if (failCount > 0) {
      console.log(`❌ Failed: ${failCount} tools`);
    }
    console.log("=".repeat(60));
    
    process.exit(failCount > 0 ? 1 : 0);
    
  } catch (error) {
    console.error("\n❌ Error fetching tools:", error);
    process.exit(1);
  }
}

updateToolDescriptions().catch((error) => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});



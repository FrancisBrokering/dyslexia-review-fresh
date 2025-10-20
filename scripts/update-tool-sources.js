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

// Map of tool titles to their sources
const toolSources = {
  "Speechify": "https://en.wikipedia.org/wiki/Speechify",
  "Bookshare": "https://en.wikipedia.org/wiki/Bookshare",
  "Read&Write": "https://www.texthelp.com/products/read-and-write-education/"
};

async function updateToolSources() {
  console.log("🔄 Updating tool sources...\n");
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
        
        // Check if we have a source for this tool
        const source = toolSources[toolTitle];
        
        if (source) {
          // Update the tool document
          await updateDoc(doc(db, "tools", toolDoc.id), {
            source: source
          });
          
          console.log(`   ✅ Updated source: ${source}`);
          console.log(`   📋 Document ID: ${toolDoc.id}\n`);
          successCount++;
        } else {
          console.log(`   ⚠️  No source defined in script, skipping`);
          console.log(`   💡 Add "${toolTitle}": "source URL" to toolSources\n`);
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
      console.log(`⚠️  Skipped: ${skippedCount} tools (no source defined)`);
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

updateToolSources().catch((error) => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});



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

// Map of tool titles to their local icon paths
// UPDATE THIS MAP with your actual filenames
const toolIconPaths = {
  "Speechify": "/tools/speechify.png",
  "Bookshare": "/tools/bookshare.png",
  "Read&Write": "/tools/read-write.png"
};

async function updateToolIconPaths() {
  console.log("🔄 Updating tool icon paths to local images...\n");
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
        
        // Check if we have a local icon path for this tool
        const localIconPath = toolIconPaths[toolTitle];
        
        if (localIconPath) {
          // Update the tool document
          await updateDoc(doc(db, "tools", toolDoc.id), {
            icon: localIconPath
          });
          
          console.log(`   ✅ Updated icon: ${localIconPath}`);
          console.log(`   📋 Document ID: ${toolDoc.id}\n`);
          successCount++;
        } else {
          console.log(`   ⚠️  No local icon path defined in script, skipping`);
          console.log(`   💡 Add "${toolTitle}": "/tools/your-file.png" to toolIconPaths\n`);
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
      console.log(`⚠️  Skipped: ${skippedCount} tools (no icon path defined)`);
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

updateToolIconPaths().catch((error) => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});



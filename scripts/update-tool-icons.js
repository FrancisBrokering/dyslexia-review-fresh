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

// Map of tool titles to their website domains for icon fetching
const toolIconMap = {
  "Speechify": "speechify.com",
  "Bookshare": "www.bookshare.org",
  "Read&Write": "www.texthelp.com"
};

async function updateToolIcons() {
  console.log("🔄 Updating tool icons...\n");
  console.log("Project:", firebaseConfig.projectId);
  console.log("=".repeat(60) + "\n");
  
  let successCount = 0;
  let failCount = 0;
  
  try {
    // Get all tools
    const toolsSnapshot = await getDocs(collection(db, "tools"));
    console.log(`Found ${toolsSnapshot.size} tools to update\n`);
    
    for (const toolDoc of toolsSnapshot.docs) {
      const toolData = toolDoc.data();
      const toolTitle = toolData.title;
      
      try {
        console.log(`📝 Updating: ${toolTitle}`);
        
        // Get domain from map or extract from websiteUrl
        let domain = toolIconMap[toolTitle];
        if (!domain && toolData.websiteUrl) {
          const urlObj = new URL(toolData.websiteUrl);
          domain = urlObj.hostname;
        }
        
        if (domain) {
          // Use Clearbit Logo API (provides high-quality company logos)
          // Falls back gracefully if logo not found
          const newIconUrl = `https://logo.clearbit.com/${domain}`;
          
          // Update the tool document
          await updateDoc(doc(db, "tools", toolDoc.id), {
            icon: newIconUrl
          });
          
          console.log(`   ✅ Updated icon: ${newIconUrl}`);
          console.log(`   📋 Document ID: ${toolDoc.id}\n`);
          successCount++;
        } else {
          console.log(`   ⚠️  No domain found, skipping\n`);
          failCount++;
        }
        
      } catch (error) {
        console.error(`   ❌ Failed: ${error.message}\n`);
        failCount++;
      }
    }
    
    console.log("=".repeat(60));
    console.log(`✅ Successfully updated: ${successCount} tools`);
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

updateToolIcons().catch((error) => {
  console.error("\n❌ Fatal error:", error);
  process.exit(1);
});


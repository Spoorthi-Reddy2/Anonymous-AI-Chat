// test-mongo.js
// Simple MongoDB connectivity test using Node.js
// Usage:
//   - Put your connection string in .env.local as MONGODB_URI, or
//   - Replace the fallback string below with your URI

const { MongoClient } = require("mongodb");
require("dotenv").config({ path: ".env.local" });

//const uri = process.env.MONGODB_URI;
//const uri= mongodb+srv://spoorthir77_db_user:GtOooHQGLgbmZ3lU@cluster0.byp3gfs.mongodb.net/sample_mflix?retryWrites=true&w=majority&appName=Cluster0
const uri = "mongodb+srv://spoorthir77_db_user:x32iVIYUA5dqBhS0@cluster0.byp3gfs.mongodb.net/sample_mflix?retryWrites=true&w=majority&appName=Cluster0";

async function run() {
  try {
    if (!uri || uri.includes("YOUR_MONGO_URI_HERE")) {
      console.error("❌ No MongoDB URI provided. Set MONGODB_URI in .env.local or edit test-mongo.js.");
      process.exit(1);
    }

    console.log("⏳ Trying to connect to MongoDB...");
    const client = new MongoClient(uri);
    await client.connect();
    console.log("✅ Connected successfully to MongoDB!");

    const db = client.db(); // Uses the database specified in the URI
    const collections = await db.listCollections().toArray();
    console.log("📂 Collections:", collections.map((c) => c.name));

    await client.close();
  } catch (err) {
    console.error("❌ Connection failed:", err?.message || err);
    process.exit(1);
  }
}

run();



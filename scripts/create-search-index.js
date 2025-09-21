const { MongoClient } = require("mongodb")

async function createSearchIndex() {
  const client = new MongoClient(process.env.MONGODB_URI)

  try {
    await client.connect()
    const db = client.db("anon_chat")
    const collection = db.collection("messages")

    // Create text index on message text and user name
    await collection.createIndex(
      {
        text: "text",
        "user.name": "text",
      },
      {
        name: "message_search_index",
        weights: {
          text: 10,
          "user.name": 5,
        },
      },
    )

    console.log("Search index created successfully")
  } catch (error) {
    console.error("Error creating search index:", error)
  } finally {
    await client.close()
  }
}

createSearchIndex()

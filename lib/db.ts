import { MongoClient } from "mongodb"

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

const uri = process.env.MONGODB_URI

let client: MongoClient | undefined
let clientPromise: Promise<MongoClient>

if (!uri) {
  console.error("[db] MONGODB_URI is not set. Database operations will be disabled.")
  clientPromise = Promise.reject(new Error("MONGODB_URI not set"))
} else if (process.env.NODE_ENV === "development") {
  // In development mode, use a global variable so that the value
  // is preserved across module reloads caused by HMR (Hot Module Replacement).
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, { maxPoolSize: 10 })
    global._mongoClientPromise = client.connect()
  }
  clientPromise = global._mongoClientPromise as Promise<MongoClient>
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, { maxPoolSize: 10 })
  clientPromise = client.connect()
}

export async function connectDB() {
  const client = await clientPromise
  return client.db("anon_chat")
}

export default clientPromise

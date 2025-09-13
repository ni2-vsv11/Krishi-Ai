import { MongoClient, type Db, type Collection, type ObjectId } from "mongodb"

declare global {
  // eslint-disable-next-line no-var
  var __mongoClientPromise: Promise<MongoClient> | undefined
}

const uri = process.env.MONGODB_URI || process.env.mongodb_uri
if (!uri) throw new Error("Missing MONGODB_URI env var")

let clientPromise: Promise<MongoClient>
if (process.env.NODE_ENV === "development") {
  if (!global.__mongoClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    })
    global.__mongoClientPromise = client.connect()
  }
  clientPromise = global.__mongoClientPromise
} else {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  })
  clientPromise = client.connect()
}

export async function getDb(): Promise<Db> {
  const client = await clientPromise
  return client.db() // uses default from connection string
}

export type UserRole = "farmer" | "admin"

export interface UserDoc {
  _id: ObjectId
  name: string
  email: string
  phoneNumber?: string
  passwordHash?: string
  googleId?: string
  role: UserRole
  createdAt: Date
}

export interface AnalysisDoc {
  _id: ObjectId
  userId: ObjectId
  question: string
  language?: string
  imageBase64?: string // kept small (recommend using real storage later)
  aiText: string
  aiSummary?: string
  cropType?: string
  severity?: "low" | "medium" | "high"
  embedding?: number[] // vector for semantic search
  createdAt: Date
}

export async function usersCollection(): Promise<Collection<UserDoc>> {
  const db = await getDb()
  const col = db.collection<UserDoc>("users")
  await col.createIndex({ email: 1 }, { unique: true })
  await col.createIndex({ phoneNumber: 1 }, { unique: true, sparse: true })
  await col.createIndex({ googleId: 1 }, { unique: true, sparse: true })
  return col
}

export async function analysesCollection(): Promise<Collection<AnalysisDoc>> {
  const db = await getDb()
  const col = db.collection<AnalysisDoc>("analyses")
  await col.createIndex({ userId: 1, createdAt: -1 })
  await col.createIndex({ aiText: "text", question: "text" })
  return col
}

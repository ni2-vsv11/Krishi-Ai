import type { NextRequest } from "next/server"
import { getUserFromAuthHeader } from "@/lib/auth"
import { analysesCollection } from "@/lib/db"
import { embedText, cosineSimilarity } from "@/lib/ai"

export async function POST(req: NextRequest) {
  const user = await getUserFromAuthHeader(req.headers.get("authorization"))
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { query } = await req.json()
    const q = String(query || "").trim()
    if (!q) return Response.json({ error: "Query required" }, { status: 400 })

    const col = await analysesCollection()

    // Try vector similarity if we have embeddings
    const userDocs = await col
      .find({ userId: user._id as any }, { projection: { _id: 1, question: 1, aiText: 1, embedding: 1, createdAt: 1 } })
      .limit(500)
      .toArray()

    let results = userDocs
    const queryEmbedding = await embedText(q)
    const ranked = userDocs
      .filter((d) => Array.isArray(d.embedding) && d.embedding.length === queryEmbedding.length)
      .map((d) => ({ doc: d, score: cosineSimilarity(queryEmbedding, d.embedding as number[]) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(({ doc, score }) => ({ ...doc, _id: String(doc._id), score }))

    // Fallback to simple text search if no embeddings present
    if (ranked.length === 0) {
      results = await col
        .find({ userId: user._id as any, $text: { $search: q } }, { projection: { embedding: 0 } })
        .limit(10)
        .toArray()
      return Response.json({ matches: results.map((d) => ({ ...d, _id: String(d._id) })) })
    }

    return Response.json({ matches: ranked })
  } catch (err: any) {
    return Response.json({ error: "Search failed", details: err?.message }, { status: 500 })
  }
}

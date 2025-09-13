import type { NextRequest } from "next/server"
import { analysesCollection } from "@/lib/db"
import { getUserFromAuthHeader } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function GET(req: NextRequest) {
  const user = await getUserFromAuthHeader(req.headers.get("authorization"))
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const q = searchParams.get("q")?.trim()
  const from = searchParams.get("from") ? new Date(String(searchParams.get("from"))) : undefined
  const to = searchParams.get("to") ? new Date(String(searchParams.get("to"))) : undefined
  const language = searchParams.get("language") || undefined

  const filter: any = { userId: new ObjectId(user._id) }
  if (language) filter.language = language
  if (from || to) filter.createdAt = { ...(from && { $gte: from }), ...(to && { $lte: to }) }
  if (q) filter.$text = { $search: q }

  const col = await analysesCollection()
  const items = await col
    .find(filter, { projection: { embedding: 0 } })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray()

  return Response.json({ items: items.map((i) => ({ ...i, _id: String(i._id), userId: String(i.userId) })) })
}

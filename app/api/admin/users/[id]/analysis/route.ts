import type { NextRequest } from "next/server"
import { analysesCollection } from "@/lib/db"
import { requireUser } from "@/lib/auth"
import { ObjectId } from "mongodb"

function assertAdmin(user: any) {
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const me = await requireUser(req as unknown as Request)
    const forbidden = assertAdmin(me)
    if (forbidden) return forbidden

    const userId = new ObjectId(params.id)
    const col = await analysesCollection()
    const analyses = await col
      .find({ userId }, { projection: { embedding: 0 } })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray()

    return Response.json({ analyses: analyses.map((a) => ({ ...a, _id: String(a._id), userId: String(a.userId) })) })
  } catch (err: any) {
    return Response.json({ error: "Failed to fetch analyses", details: err?.message }, { status: 500 })
  }
}




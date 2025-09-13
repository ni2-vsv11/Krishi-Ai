import type { NextRequest } from "next/server"
import { usersCollection, analysesCollection } from "@/lib/db"
import { requireUser } from "@/lib/auth"

function assertAdmin(user: any) {
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const me = await requireUser(req as unknown as Request)
    const forbidden = assertAdmin(me)
    if (forbidden) return forbidden

    const users = await usersCollection()
    const analyses = await analysesCollection()

    const [totalFarmers, totalAnalyses, todayAnalyses] = await Promise.all([
      users.countDocuments({}),
      analyses.countDocuments({}),
      analyses.countDocuments({ createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
    ])

    return Response.json({ totalFarmers, activeFarmers: totalFarmers, totalAnalyses, todayAnalyses })
  } catch (err: any) {
    return Response.json({ error: "Failed to fetch stats", details: err?.message }, { status: 500 })
  }
}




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

    const list = await users
      .find({}, { projection: { passwordHash: 0, googleId: 0 } })
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray()

    const userIds = list.map((u) => u._id)
    const counts = await analyses
      .aggregate([
        { $match: { userId: { $in: userIds } } },
        { $group: { _id: "$userId", count: { $sum: 1 } } },
      ])
      .toArray()
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]))

    const farmers = list.map((u) => ({
      _id: String(u._id),
      name: u.name,
      mobileNo: u.phoneNumber || "",
      email: u.email,
      role: u.role,
      createdAt: u.createdAt?.toISOString?.() || new Date().toISOString(),
      lastActive: undefined,
      analysisCount: countMap.get(String(u._id)) || 0,
      status: (u as any).status || "active",
    }))

    return Response.json({ farmers })
  } catch (err: any) {
    return Response.json({ error: "Failed to fetch users", details: err?.message }, { status: 500 })
  }
}



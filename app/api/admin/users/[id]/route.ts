import type { NextRequest } from "next/server"
import { usersCollection } from "@/lib/db"
import { requireUser } from "@/lib/auth"
import { ObjectId } from "mongodb"

function assertAdmin(user: any) {
  if (!user || user.role !== "admin") {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const me = await requireUser(req as unknown as Request)
    const forbidden = assertAdmin(me)
    if (forbidden) return forbidden

    const body = await req.json()
    const status = String(body?.status || "").trim()
    if (!status) return Response.json({ error: "status required" }, { status: 400 })

    const users = await usersCollection()
    await users.updateOne({ _id: new ObjectId(params.id) }, { $set: { status } as any })
    return Response.json({ ok: true })
  } catch (err: any) {
    return Response.json({ error: "Failed to update user", details: err?.message }, { status: 500 })
  }
}




import type { NextRequest } from "next/server"
import { getUserFromAuthHeader } from "@/lib/auth"

export async function GET(req: NextRequest) {
  const user = await getUserFromAuthHeader(req.headers.get("authorization"))
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })
  return Response.json({ user: { _id: String(user._id), name: user.name, email: user.email, role: user.role } })
}

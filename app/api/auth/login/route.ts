import type { NextRequest } from "next/server"
import { usersCollection } from "@/lib/db"
import { signToken, verifyPassword } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const { email = "", password = "" } = await req.json()
    const users = await usersCollection()
    const user = await users.findOne({ email: String(email).toLowerCase().trim() })
    if (!user) return Response.json({ error: "Invalid credentials" }, { status: 401 })
    const ok = await verifyPassword(password, user.passwordHash)
    if (!ok) return Response.json({ error: "Invalid credentials" }, { status: 401 })

    const token = signToken({
      _id: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    })

    return Response.json(
      { token, user: { _id: String(user._id), name: user.name, email: user.email, role: user.role } },
      { status: 200 },
    )
  } catch (err: any) {
    return Response.json({ error: "Login failed", details: err?.message }, { status: 500 })
  }
}

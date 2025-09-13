import type { NextRequest } from "next/server"
import { usersCollection } from "@/lib/db"
import { signToken, verifyPassword } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const email = String(body?.email || "").toLowerCase().trim()
    const password = String(body?.password || "")

    if (!email || !password) {
      return Response.json({ error: "Email and password are required" }, { status: 400 })
    }

    const users = await usersCollection()
    const user = await users.findOne({ 
      $or: [
        { email },
        { phoneNumber: email }
      ],
      role: "admin"
    })

    if (!user) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 })
    }

    if (!user.passwordHash) {
      return Response.json({ error: "Password not set for this account" }, { status: 401 })
    }

    const isValidPassword = await verifyPassword(password, user.passwordHash)
    if (!isValidPassword) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const token = signToken({
      _id: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    })

    return Response.json({ 
      token, 
      user: { 
        _id: String(user._id), 
        name: user.name, 
        email: user.email, 
        phoneNumber: user.phoneNumber,
        role: user.role 
      } 
    }, { status: 200 })
  } catch (err: any) {
    return Response.json({ error: "Admin login failed", details: err?.message }, { status: 500 })
  }
}


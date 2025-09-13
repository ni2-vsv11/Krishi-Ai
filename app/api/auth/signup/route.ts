import type { NextRequest } from "next/server"
import { usersCollection } from "@/lib/db"
import { hashPassword, signToken } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = String(body?.name || "").trim()
    const email = String(body?.email || "").toLowerCase().trim()
    const phoneNumber = String(body?.mobileNumber || body?.phoneNumber || "").trim()
    const password = String(body?.password || "")
    const role = (body?.role === "admin" ? "admin" : "farmer") as "admin" | "farmer"

    if (!name || !email) {
      return Response.json({ error: "Missing name or email" }, { status: 400 })
    }

    const users = await usersCollection()
    
    // Check if user exists by email
    const existingUser = await users.findOne({ email })
    if (existingUser) return Response.json({ error: "Email already registered" }, { status: 409 })

    // If phone number provided, check if it's already used
    if (phoneNumber) {
      const existingPhone = await users.findOne({ phoneNumber })
      if (existingPhone) return Response.json({ error: "Phone number already registered" }, { status: 409 })
    }

    // Create user document
    const userDoc: any = {
      name,
      email,
      phoneNumber: phoneNumber || undefined,
      role,
      createdAt: new Date(),
    }

    // Only add password hash if password is provided (for regular signup)
    if (password) {
      userDoc.passwordHash = await hashPassword(password)
    }

    const result = await users.insertOne(userDoc)

    const token = signToken({
      _id: String(result.insertedId),
      email,
      role,
      name,
    })

    return Response.json({ 
      token, 
      user: { 
        _id: String(result.insertedId), 
        name, 
        email, 
        phoneNumber: phoneNumber || undefined,
        role 
      } 
    }, { status: 201 })
  } catch (err: any) {
    return Response.json({ error: "Signup failed", details: err?.message }, { status: 500 })
  }
}

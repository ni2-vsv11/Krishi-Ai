import { NextRequest } from "next/server"
import { usersCollection } from "@/lib/db"
import { signToken } from "@/lib/auth"

// Simple in-memory OTP storage (in production, use Redis or database)
const otpStore = new Map<string, { otp: string; expires: number }>()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const mobileNumber = String(body?.mobileNumber || "").trim()
    const otp = String(body?.otp || "").trim()

    if (!mobileNumber || !otp) {
      return Response.json({ error: "Mobile number and OTP are required" }, { status: 400 })
    }

    // Verify OTP
    const storedOtp = otpStore.get(mobileNumber)
    if (!storedOtp || storedOtp.expires < Date.now()) {
      return Response.json({ error: "OTP expired or invalid" }, { status: 400 })
    }

    if (storedOtp.otp !== otp) {
      return Response.json({ error: "Invalid OTP" }, { status: 400 })
    }

    // Clear OTP
    otpStore.delete(mobileNumber)

    // Find or create user
    const users = await usersCollection()
    let user = await users.findOne({ phoneNumber: mobileNumber })

    if (!user) {
      // Create new user with mobile number
      const result = await users.insertOne({
        name: `Farmer ${mobileNumber.slice(-4)}`, // Default name
        email: `${mobileNumber}@mobile.krishi-ai.local`, // Temporary email
        phoneNumber: mobileNumber,
        role: "farmer",
        createdAt: new Date(),
      } as any)
      
      user = await users.findOne({ _id: result.insertedId })
    }

    if (!user) {
      return Response.json({ error: "User creation failed" }, { status: 500 })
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
    return Response.json({ error: "OTP verification failed", details: err?.message }, { status: 500 })
  }
}


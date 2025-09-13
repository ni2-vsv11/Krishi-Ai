import { NextRequest } from "next/server"
import { usersCollection } from "@/lib/db"
import { signToken } from "@/lib/auth"

// Simple in-memory OTP storage (in production, use Redis or database)
const otpStore = new Map<string, { otp: string; expires: number }>()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const mobileNumber = String(body?.mobileNumber || "").trim()

    if (!mobileNumber) {
      return Response.json({ error: "Mobile number is required" }, { status: 400 })
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expires = Date.now() + 5 * 60 * 1000 // 5 minutes

    // Store OTP
    otpStore.set(mobileNumber, { otp, expires })

    // In production, send SMS here
    console.log(`OTP for ${mobileNumber}: ${otp}`)

    return Response.json({ 
      message: "OTP sent successfully",
      // Remove this in production
      otp: process.env.NODE_ENV === "development" ? otp : undefined
    }, { status: 200 })
  } catch (err: any) {
    return Response.json({ error: "Failed to send OTP", details: err?.message }, { status: 500 })
  }
}


import { NextRequest } from "next/server"
import { usersCollection } from "@/lib/db"
import { signToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const code = searchParams.get("code")
    const error = searchParams.get("error")

    if (error) {
      return Response.redirect(new URL("/auth/login?error=access_denied", req.url))
    }

    if (!code) {
      // Redirect to Google OAuth
      const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth")
      googleAuthUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!)
      googleAuthUrl.searchParams.set("redirect_uri", `${process.env.FRONTEND_URL}/api/auth/google`)
      googleAuthUrl.searchParams.set("response_type", "code")
      googleAuthUrl.searchParams.set("scope", "openid email profile")
      googleAuthUrl.searchParams.set("access_type", "offline")

      return Response.redirect(googleAuthUrl.toString())
    }

    // Exchange code for token
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        code,
        grant_type: "authorization_code",
        redirect_uri: `${process.env.FRONTEND_URL}/api/auth/google`,
      }),
    })

    const tokenData = await tokenResponse.json()
    if (!tokenData.access_token) {
      return Response.redirect(new URL("/auth/login?error=token_failed", req.url))
    }

    // Get user info from Google
    const userResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })
    const googleUser = await userResponse.json()

    if (!googleUser.email) {
      return Response.redirect(new URL("/auth/login?error=no_email", req.url))
    }

    const users = await usersCollection()
    let user = await users.findOne({ email: googleUser.email })

    if (!user) {
      // Create new user
      const result = await users.insertOne({
        name: googleUser.name || googleUser.email.split("@")[0],
        email: googleUser.email,
        googleId: googleUser.id,
        role: "farmer",
        createdAt: new Date(),
      } as any)
      
      user = await users.findOne({ _id: result.insertedId })
    } else if (!user.googleId) {
      // Link Google account to existing user
      await users.updateOne(
        { _id: user._id },
        { $set: { googleId: googleUser.id } }
      )
      user.googleId = googleUser.id
    }

    if (!user) {
      return Response.redirect(new URL("/auth/login?error=user_creation_failed", req.url))
    }

    const token = signToken({
      _id: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    })

    // Redirect to dashboard with token
    const redirectUrl = new URL("/dashboard", req.url)
    redirectUrl.searchParams.set("token", token)
    
    return Response.redirect(redirectUrl.toString())
  } catch (err: any) {
    console.error("Google OAuth error:", err)
    return Response.redirect(new URL("/auth/login?error=oauth_failed", req.url))
  }
}


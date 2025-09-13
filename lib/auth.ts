import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { ObjectId } from "mongodb"
import { usersCollection, type UserDoc, type UserRole } from "./db"

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) throw new Error("Missing JWT_SECRET env var")

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

export interface JwtUser {
  _id: string
  email: string
  role: UserRole
  name: string
}

export function signToken(user: JwtUser) {
  return jwt.sign(user, JWT_SECRET!, { algorithm: "HS256", expiresIn: "7d" })
}

export function verifyToken(token: string): JwtUser | null {
  try {
    return jwt.verify(token, JWT_SECRET!) as JwtUser
  } catch {
    return null
  }
}

export async function getUserFromAuthHeader(authHeader?: string | null): Promise<UserDoc | null> {
  if (!authHeader) return null
  const [type, token] = authHeader.split(" ")
  if (type !== "Bearer" || !token) return null
  const payload = verifyToken(token)
  if (!payload?._id) return null
  const users = await usersCollection()
  return users.findOne({ _id: new ObjectId(payload._id) })
}

function jsonError(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "content-type": "application/json" },
  })
}

function parseCookies(cookieHeader: string | null) {
  const out: Record<string, string> = {}
  if (!cookieHeader) return out
  const parts = cookieHeader.split(";")
  for (const p of parts) {
    const [k, ...v] = p.trim().split("=")
    if (!k) continue
    out[k] = decodeURIComponent(v.join("=") || "")
  }
  return out
}

async function getUserFromCookie(cookieHeader: string | null): Promise<UserDoc | null> {
  const cookies = parseCookies(cookieHeader)
  const token = cookies["token"]
  if (!token) return null
  const payload = verifyToken(token)
  if (!payload?._id) return null
  const users = await usersCollection()
  return users.findOne({ _id: new ObjectId(payload._id) })
}

export async function requireUser(req: Request): Promise<UserDoc> {
  // Prefer Authorization: Bearer <token>
  const authHeader = req.headers.get("authorization")
  const fromHeader = await getUserFromAuthHeader(authHeader)
  if (fromHeader) return fromHeader

  // Fallback to cookie "token"
  const fromCookie = await getUserFromCookie(req.headers.get("cookie"))
  if (fromCookie) return fromCookie

  // Unauthorized - throw a JSON Response so callers can `catch (e instanceof Response)`
  throw jsonError(401, "Unauthorized")
}

import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET

async function uploadToCloudinary(dataUri: string) {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary environment variables not set")
  }
  const { v2: cloudinary } = await import("cloudinary")
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  })
  const res = await cloudinary.uploader.upload(dataUri, {
    folder: "krishi-ai",
    resource_type: "image",
  })
  return res.secure_url as string
}

export async function POST(req: Request) {
  try {
    await requireUser(req)
    const form = await (req as any).formData?.()
    if (!form) {
      return NextResponse.json({ error: "Expected multipart/form-data with 'file'" }, { status: 400 })
    }
    const file = form.get("file") as File | null
    if (!file) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 })
    }
    const arrayBuf = await file.arrayBuffer()
    const base64 = Buffer.from(arrayBuf).toString("base64")
    const dataUri = `data:${file.type || "image/jpeg"};base64,${base64}`
    const url = await uploadToCloudinary(dataUri)
    return NextResponse.json({ url })
  } catch (e: any) {
    if (e instanceof Response) return e
    return NextResponse.json({ error: e?.message || "Upload failed" }, { status: 500 })
  }
}

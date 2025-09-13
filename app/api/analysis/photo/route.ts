import type { NextRequest } from "next/server"
import { aiAnalyzeCrop } from "@/lib/ai"

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET

async function uploadToCloudinaryDataUri(dataUri: string) {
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const question = String(body?.question || "").trim() || "Analyze the plant health and possible diseases"
    const language = body?.language ? String(body.language) : undefined
    const cropTypeHint = body?.cropType ? String(body.cropType) : undefined
    let imageUrl = typeof body?.imageUrl === "string" ? body.imageUrl : undefined
    const imageBase64 = typeof body?.imageBase64 === "string" ? body.imageBase64 : undefined

    if (!imageUrl && imageBase64?.startsWith("data:")) {
      imageUrl = await uploadToCloudinaryDataUri(imageBase64)
    }

    if (!imageUrl) return Response.json({ error: "imageUrl or imageBase64 is required" }, { status: 400 })

    console.log("Photo analysis request:", { 
      hasImageUrl: !!imageUrl, 
      hasImageBase64: !!imageBase64, 
      imageUrl: imageUrl?.substring(0, 50) + "...",
      timestamp: new Date().toISOString()
    })

    const aiText = await aiAnalyzeCrop({
      question,
      language,
      hasImage: true,
      cropTypeHint,
      imageUrl,
      imageBase64,
    })

    return Response.json({ 
      question, 
      imageUrl, 
      usedBase64: Boolean(imageBase64), 
      aiText,
      timestamp: new Date().toISOString()
    }, { status: 200 })
  } catch (err: any) {
    return Response.json({ error: "AI Photo analysis failed", details: err?.message }, { status: 500 })
  }
}



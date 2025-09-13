import type { NextRequest } from "next/server"
import { getUserFromAuthHeader } from "@/lib/auth"
import { analysesCollection } from "@/lib/db"
import { aiAnalyzeCrop, embedText } from "@/lib/ai"
import { ObjectId } from "mongodb"

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromAuthHeader(req.headers.get("authorization"))
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const question = String(body?.question || "").trim()
    const imageBase64 =
      typeof body?.imageBase64 === "string" && body.imageBase64.startsWith("data:") ? body.imageBase64 : undefined
    const imageUrl = typeof body?.imageUrl === "string" ? body.imageUrl : undefined
    const language = body?.language ? String(body.language) : undefined
    const cropTypeHint = body?.cropType ? String(body.cropType) : undefined

    if (!question) return Response.json({ error: "Question is required" }, { status: 400 })

    const aiText = await aiAnalyzeCrop({
      question,
      language,
      hasImage: !!imageBase64 || !!imageUrl,
      cropTypeHint,
      imageUrl,
    })

    const embedding = await embedText(`${question}\n\n${aiText}`)

    const analyses = await analysesCollection()
    const doc = {
      userId: new ObjectId(user._id),
      question,
      language,
      imageBase64, // consider replacing with real file storage later
      imageUrl,
      aiText,
      createdAt: new Date(),
      embedding,
    }
    const res = await analyses.insertOne(doc as any)

    return Response.json({ id: String(res.insertedId), aiText }, { status: 201 })
  } catch (err: any) {
    return Response.json({ error: "Analysis failed", details: err?.message }, { status: 500 })
  }
}

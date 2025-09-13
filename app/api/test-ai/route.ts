import type { NextRequest } from "next/server"
import { aiAnalyzeCrop } from "@/lib/ai"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const question = String(body?.question || "").trim()
    const language = body?.language ? String(body.language) : undefined
    const cropTypeHint = body?.cropType ? String(body.cropType) : undefined

    if (!question) return Response.json({ error: "Question is required" }, { status: 400 })

    const aiText = await aiAnalyzeCrop({
      question,
      language,
      hasImage: false,
      cropTypeHint,
    })

    return Response.json({ question, aiText }, { status: 200 })
  } catch (err: any) {
    return Response.json({ error: "AI Analysis failed", details: err?.message }, { status: 500 })
  }
}


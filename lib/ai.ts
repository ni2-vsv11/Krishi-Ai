import { generateText, embed, generateObject, image } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { z } from "zod"

// Configure Google AI with API key fallback to support both standard and user-provided env names
const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API,
})

// Use user's single Gemini key (GEMINI_API) and default to gemini-2.5-flash for both
const DEFAULT_MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash"
const MULTIMODAL_MODEL = process.env.GEMINI_MULTIMODAL_MODEL || "gemini-2.5-flash"
const DEFAULT_EMBEDDING = process.env.GOOGLE_EMBEDDING_MODEL || "text-embedding-004"

// Schema for structured crop analysis
const CropAnalysisSchema = z.object({
  diagnosis: z.string().describe("Brief diagnosis of the crop issue"),
  severity: z.enum(["low", "medium", "high"]).describe("Severity level of the issue"),
  confidence: z.number().min(0).max(100).describe("Confidence level in the diagnosis (0-100)"),
  immediateSteps: z.array(z.string()).min(3).max(8).describe("Immediate actionable steps for the farmer"),
  preventionTips: z.array(z.string()).min(3).max(8).describe("Prevention tips for future"),
  cropType: z.string().describe("Crop type IDENTIFIED FROM THE PHOTO (e.g., tomato, maize). If unsure, use 'uncertain'."),
  diseaseName: z.string().optional().describe("Specific disease name if identified"),
  // Added: force image-grounded reasoning
  visualEvidence: z.array(z.string()).min(3).describe("Visual cues from the photo that support the diagnosis"),
  topCauses: z.array(z.string()).min(2).max(3).describe("Ranked likely causes with short reasons"),
})

// Lightweight pre-step: identify crop from the image to avoid stale context
const CropIdSchema = z.object({
  crop: z.enum([
    "tomato",
    "maize",
    "corn",
    "rice",
    "wheat",
    "cotton",
    "chili",
    "potato",
    "uncertain",
  ]).describe("Best-guess crop visible in the image"),
})

async function identifyCropFromImage(params: { imageUrl?: string; imageBase64?: string }) {
  const hasInlineBase64 = typeof params.imageBase64 === "string" && params.imageBase64.startsWith("data:")
  const useMultimodal = hasInlineBase64 || !!params.imageUrl
  if (!useMultimodal) return "uncertain"

  const sys = `Identify the crop species from the IMAGE only. Respond with one label: tomato, maize, corn, rice, wheat, cotton, chili, potato, or uncertain.`
  const { object } = await generateObject({
    model: google(MULTIMODAL_MODEL),
    system: sys,
    schema: CropIdSchema,
    temperature: 0.3,
    input: (() => {
      const parts: any[] = [`Crop identification from photo - ${Date.now()}`]
      if (hasInlineBase64) {
        const [header, base64] = String(params.imageBase64).split(",", 2)
        const mimeMatch = header.match(/^data:(.*?);base64$/)
        const mimeType = mimeMatch?.[1] || "image/jpeg"
        parts.push(image({ base64, mimeType }))
      } else if (params.imageUrl) {
        parts.push(image(params.imageUrl))
      }
      return parts
    })(),
  })
  const crop = (object as any).crop as string
  return crop === "corn" ? "maize" : crop
}

export async function aiAnalyzeCrop(input: {
  question: string
  language?: string
  hasImage?: boolean
  cropTypeHint?: string
  imageUrl?: string
  imageBase64?: string
}) {
  const system = `You are Krishi AI, an expert crop doctor for Indian agriculture.

Rules:
- Analyze the PROVIDED IMAGE first. Base your diagnosis on visible cues. Do not add disclaimers like "as an AI".
- If the crop type can be visually inferred (e.g., maize/corn, rice, wheat, cotton), identify it.
- Rank top 3 likely causes with short reasoning tied to visual evidence (e.g., missing kernels, insect frass, silk damage, leaf lesions, rust pustules, mosaic patterns, wilting).
- Prefer specific diagnoses over generic "fungal disease". If uncertain, say "uncertain" and ask for 1–2 targeted photos.
- Give step-by-step, practical, low-cost actions available in Indian markets. Use generic names plus 1–2 common actives.
- Never diagnose fungal ear rots (e.g., Fusarium) unless the photo shows mold growth (white/pink) on kernels/silk or clear mycelium; otherwise prefer pollination stress, insect silk clipping, drought/heat injury when kernels are aborted without mold.
- Avoid templated text. Each answer MUST describe at least 3 unique, image-specific observations.
- Be concise and actionable. No safety-irrelevant disclaimers.`

  // Try to identify crop from image to avoid stale assumptions
  const detectedCrop = await identifyCropFromImage({ imageUrl: input.imageUrl, imageBase64: input.imageBase64 }).catch(
    () => "uncertain",
  )

  const analysisId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  const prompt = [
    `Task: Diagnose crop issue from the attached photo and question. Use ONLY what is visible in THIS image. Analysis ID: ${analysisId}`,
    `Farmer Question: ${input.question}`,
    detectedCrop ? `Detected Crop (from image): ${detectedCrop}` : "",
    input.cropTypeHint ? `Farmer Crop Hint: ${input.cropTypeHint}` : "",
    input.language ? `Preferred Language: ${input.language}` : "",
    input.imageUrl ? `Image URL: ${input.imageUrl}` : "",
    "",
    "Output requirements:",
    "1) Identify crop (if visible) and specific diagnosis based on visual evidence in the photo.",
    "2) Severity (low/medium/high) and confidence (0-100).",
    "3) Visual Evidence: 3-6 bullets describing what you SEE (colors, patterns, location e.g. tip, base, along veins, presence/absence of mold, insects/frass).",
    "4) Top Causes Ranked (up to 3): cause + one-line reason tied to the image.",
    "5) Immediate Steps: practical, low-cost, step-by-step (with typical rates if relevant).",
    "6) Prevention Tips: 3-6 bullets suitable for Indian conditions.",
    "",
    "Focus on solutions that are:",
    "- Affordable for small farmers",
    "- Available in Indian markets",
    "- Suitable for local conditions",
    "- Easy to implement"
  ].filter(Boolean).join("\n")

  try {
    // Build multimodal input when image is provided
    const hasInlineBase64 = typeof input.imageBase64 === "string" && input.imageBase64.startsWith("data:")
    const useMultimodal = hasInlineBase64 || !!input.imageUrl

    const call = await generateObject({
      model: google(useMultimodal ? MULTIMODAL_MODEL : DEFAULT_MODEL),
      system,
      schema: CropAnalysisSchema,
      temperature: 0.3,
      input: (() => {
        if (!useMultimodal) return prompt
        const parts: any[] = [prompt]
        if (hasInlineBase64) {
          const [header, base64] = String(input.imageBase64).split(",", 2)
          const mimeMatch = header.match(/^data:(.*?);base64$/)
          const mimeType = mimeMatch?.[1] || "image/jpeg"
          parts.push(image({ base64, mimeType }))
        } else if (input.imageUrl) {
          parts.push(image(input.imageUrl))
        }
        return parts
      })(),
    })

    // Format the response for the farmer
    const analysis = call.object as any
    const response = [
      `**Diagnosis:** ${analysis.diagnosis}`,
      `**Severity:** ${analysis.severity.toUpperCase()}`,
      `**Confidence:** ${analysis.confidence}%`,
      analysis.diseaseName ? `**Disease:** ${analysis.diseaseName}` : "",
      analysis.cropType ? `**Crop:** ${analysis.cropType}` : "",
      "",
      analysis.visualEvidence?.length ? "**Visual Evidence:**" : "",
      ...(analysis.visualEvidence?.map((v: string) => `• ${v}`) || []),
      analysis.topCauses?.length ? "\n**Top Causes Ranked:**" : "",
      ...(analysis.topCauses?.map((c: string) => `• ${c}`) || []),
      "",
      "**Immediate Steps:**",
      ...analysis.immediateSteps.map(step => `• ${step}`),
      "",
      "**Prevention Tips:**",
      ...analysis.preventionTips.map(tip => `• ${tip}`)
    ].filter(Boolean).join("\n")

    return response
  } catch (error: any) {
    console.error("AI Analysis error:", error?.message || error)
    
    // Check if it's a quota error
    if (error?.message?.includes("quota") || error?.message?.includes("429")) {
      console.log("Quota exceeded, using fallback response")
      return getFallbackResponse(input.question, input.cropTypeHint)
    }
    
    // Fallback to simple text generation
    try {
      const { text } = await generateText({
        model: google(DEFAULT_MODEL),
        system,
        prompt,
      })
      return text
    } catch (fallbackError) {
      console.error("Fallback also failed:", fallbackError)
      return getFallbackResponse(input.question, input.cropTypeHint)
    }
  }
}

function getFallbackResponse(question: string, cropType?: string): string {
  const crop = cropType || "crop"
  return `**Krishi AI Analysis (Offline Mode)**

**Diagnosis:** Based on your description "${question}", this appears to be a common ${crop} issue that requires immediate attention.

**Severity:** MEDIUM - Please take action to prevent further damage.

**Immediate Steps:**
• Remove affected leaves/parts immediately
• Apply appropriate fungicide or pesticide
• Improve air circulation around plants
• Check soil moisture and drainage
• Apply balanced fertilizer

**Prevention Tips:**
• Use disease-resistant varieties
• Practice crop rotation
• Maintain proper spacing
• Regular monitoring and early detection
• Keep field clean and weed-free

*Note: This is a basic analysis. For detailed diagnosis, please try again later when AI services are available.*`
}

export async function embedText(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model: google.textEmbeddingModel(DEFAULT_EMBEDDING),
    value: text,
  })
  return Array.from(embedding)
}

export function cosineSimilarity(a: number[], b: number[]) {
  if (a.length !== b.length || a.length === 0) return 0
  let dot = 0,
    na = 0,
    nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1)
}

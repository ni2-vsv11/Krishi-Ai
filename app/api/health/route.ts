export async function GET() {
  const now = new Date().toISOString()

  const env = {
    MONGODB_URI: !!(process.env.MONGODB_URI || (process as any).env?.mongodb_uri),
    GOOGLE_GENERATIVE_AI_API_KEY: !!process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    GEMINI_API: !!process.env.GEMINI_API,
    JWT_SECRET: !!process.env.JWT_SECRET,
    OPENWEATHER_API_KEY: !!process.env.OPENWEATHER_API_KEY,
    CLOUDINARY: !!(
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ),
    GOOGLE_OAUTH: !!(
      process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET
    ),
  }

  return Response.json({
    ok: true,
    service: "krishi-ai",
    version: "v1",
    timestamp: now,
    env,
    notes: "This endpoint checks env presence only (no network calls). Use /dev/health to run full live checks.",
  })
}

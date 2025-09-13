# Environment Setup

v0 Preview note:
- .env files are not loaded in v0 Preview. Add variables in Project Settings instead.
- The .env.example is provided for local development or when you export to GitHub and run outside v0.

Required (most apps):
- MONGODB_URI — MongoDB connection string
- JWT_SECRET — a long random string for signing JWTs
- GOOGLE_GENERATIVE_AI_API_KEY (or GEMINI_API) — Gemini API key

Optional:
- GOOGLE_EMBEDDING_MODEL (default: text-embedding-004)
- GEMINI_TEXT_MODEL (default: gemini-1.5-flash)
- CLOUDINARY_* — only if you use image upload
- OPENWEATHER_API_KEY — the weather route also supports a no-key fallback

Where they’re used:
- lib/db.ts: MONGODB_URI
- lib/auth.ts: JWT_SECRET
- lib/ai.ts: GOOGLE_GENERATIVE_AI_API_KEY or GEMINI_API, GOOGLE_EMBEDDING_MODEL, GEMINI_TEXT_MODEL
- app/api/... routes read these via process.env on the server

Security:
- Never commit real secrets. For v0 Preview, set them in Project Settings.
- Rotate any keys you’ve shared publicly before using them in production.

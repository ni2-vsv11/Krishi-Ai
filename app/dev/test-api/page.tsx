"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

type JsonValue = any

function Pretty({ data }: { data: JsonValue }) {
  if (data == null) return <pre className="text-sm text-muted-foreground">No data</pre>
  const text = typeof data === "string" ? data : JSON.stringify(data, null, 2)
  return (
    <pre className="text-xs md:text-sm whitespace-pre-wrap break-words bg-muted/30 p-3 rounded-md overflow-auto max-h-72">
      {text}
    </pre>
  )
}

export default function ApiTesterPage() {
  // Auth
  const [email, setEmail] = useState<string>("")
  const [password, setPassword] = useState<string>("Passw0rd!123")
  const [name, setName] = useState<string>("Farmer Test")
  const [token, setToken] = useState<string>("")
  const [user, setUser] = useState<JsonValue>(null)

  // Analyze
  const [question, setQuestion] = useState<string>(
    "My tomato leaves have brown spots. What is the issue and how do I treat it?",
  )
  const [imageUrl, setImageUrl] = useState<string>("")
  const [analyzeResult, setAnalyzeResult] = useState<JsonValue>(null)

  // Search
  const [searchQuery, setSearchQuery] = useState<string>("tomato leaf spot organic treatment")
  const [searchResult, setSearchResult] = useState<JsonValue>(null)

  // Weather
  const [lat, setLat] = useState<string>("18.5204") // Pune, IN default
  const [lon, setLon] = useState<string>("73.8567")
  const [weatherResult, setWeatherResult] = useState<JsonValue>(null)

  // History
  const [historyResult, setHistoryResult] = useState<JsonValue>(null)

  const randomEmail = useMemo(() => {
    const id = Math.random().toString(36).slice(2, 8)
    return `farmer_${id}@example.com`
  }, [])

  // Utility: fetch wrapper with JSON-only handling and auth header
  async function apiFetch(path: string, init?: RequestInit, needsAuth?: boolean) {
    const headers = new Headers(init?.headers || {})
    headers.set("Accept", "application/json")
    if (!headers.has("Content-Type") && init?.body && !(init.body instanceof FormData)) {
      headers.set("Content-Type", "application/json")
    }
    if (needsAuth && token) {
      headers.set("Authorization", `Bearer ${token}`)
    }
    const res = await fetch(path, { ...init, headers })
    const contentType = res.headers.get("content-type") || ""
    let body: any = null
    try {
      body = contentType.includes("application/json") ? await res.json() : await res.text()
    } catch (e) {
      body = { parseError: String(e) }
    }
    return { status: res.status, ok: res.ok, body }
  }

  // Actions
  async function doSignup() {
    const e = email || randomEmail
    const res = await apiFetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email: e, password }),
    })
    setUser(res.body)
    if (res.ok && res.body?.token) setToken(res.body.token)
  }

  async function doLogin() {
    const e = email || randomEmail
    const res = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: e, password }),
    })
    if (res.ok && res.body?.token) setToken(res.body.token)
    setUser(res.body)
  }

  async function doMe() {
    const res = await apiFetch("/api/auth/me", { method: "GET" }, true)
    setUser(res.body)
  }

  async function doAnalyze() {
    // Sends JSON with optional imageUrl; adjust if your route expects multipart
    const res = await apiFetch(
      "/api/analysis/analyze",
      {
        method: "POST",
        body: JSON.stringify({ question, imageUrl: imageUrl || undefined }),
      },
      true,
    )
    setAnalyzeResult(res.body)
  }

  async function doHistory() {
    const res = await apiFetch("/api/analysis/history", { method: "GET" }, true)
    setHistoryResult(res.body)
  }

  async function doSearch() {
    const res = await apiFetch(
      "/api/search/query",
      {
        method: "POST",
        body: JSON.stringify({ query: searchQuery }),
      },
      true,
    )
    setSearchResult(res.body)
  }

  async function doWeather() {
    // Prefer lat/lon as implemented in /api/weather
    const qs = new URLSearchParams({ lat: lat.trim(), lon: lon.trim() }).toString()
    const res = await apiFetch(`/api/weather?${qs}`, { method: "GET" })
    setWeatherResult(res.body)
  }

  return (
    <main className="container mx-auto max-w-3xl px-4 py-6 space-y-6">
      <h1 className="text-2xl md:text-3xl font-semibold text-balance">API Test Console</h1>
      <p className="text-sm text-muted-foreground">
        Use this page to verify your environment variables and API routes. Run signup or login to obtain a token, then
        call protected endpoints.
      </p>

      <Card>
        <CardHeader>
          <CardTitle>1) Auth</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Farmer Name" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={randomEmail} />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Bearer Token</Label>
              <Input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Will fill after login/signup"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={doSignup}>Signup</Button>
            <Button variant="secondary" onClick={doLogin}>
              Login
            </Button>
            <Button variant="outline" onClick={doMe}>
              Me
            </Button>
          </div>
          <Pretty data={user} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>2) Analyze (AI via Gemini)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label>Question</Label>
            <Textarea value={question} onChange={(e) => setQuestion(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Image URL (optional)</Label>
            <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="flex gap-2">
            <Button onClick={doAnalyze}>Analyze</Button>
            <Button variant="outline" onClick={doHistory}>
              Load History
            </Button>
          </div>
          <Pretty data={analyzeResult} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>3) Search</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label>Query</Label>
            <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button onClick={doSearch}>Search</Button>
          </div>
          <Pretty data={searchResult} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>4) Weather</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Latitude</Label>
              <Input value={lat} onChange={(e) => setLat(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Longitude</Label>
              <Input value={lon} onChange={(e) => setLon(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={doWeather}>Fetch Weather</Button>
          </div>
          <Pretty data={weatherResult} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>5) Analysis History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Button variant="outline" onClick={doHistory}>
              Refresh History
            </Button>
          </div>
          <Pretty data={historyResult} />
        </CardContent>
      </Card>
    </main>
  )
}

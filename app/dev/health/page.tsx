"use client"

import { useEffect, useMemo, useState } from "react"

type TestResult = {
  name: string
  status: "pass" | "warn" | "fail"
  statusCode?: number
  detail?: any
  durationMs?: number
  note?: string
}

async function safeJson(res: Response) {
  const ct = res.headers.get("content-type") || ""
  if (ct.includes("application/json")) {
    try {
      return await res.json()
    } catch (e) {
      return { error: "JSON parse error", message: (e as Error).message }
    }
  }
  const text = await res.text()
  return { error: "Non-JSON response", preview: text.slice(0, 200) }
}

export default function DevHealthPage() {
  const [running, setRunning] = useState(false)
  const [results, setResults] = useState<TestResult[]>([])

  const tests = useMemo(
    () => [
      {
        name: "API Health",
        run: async (): Promise<TestResult> => {
          const t0 = performance.now()
          const res = await fetch("/api/health", { cache: "no-store" })
          const data = await safeJson(res)
          const t1 = performance.now()
          const pass = res.ok && data?.ok === true
          return {
            name: "API Health",
            status: pass ? "pass" : "fail",
            statusCode: res.status,
            detail: data,
            durationMs: Math.round(t1 - t0),
          }
        },
      },
      {
        name: "Weather (Mumbai)",
        run: async (): Promise<TestResult> => {
          const t0 = performance.now()
          const url = "/api/weather?lat=19.0760&lon=72.8777"
          let res: Response
          try {
            res = await fetch(url, { cache: "no-store" })
          } catch (e) {
            return {
              name: "Weather (Mumbai)",
              status: "fail",
              detail: { error: "Network error", message: (e as Error).message },
            }
          }
          const data = await safeJson(res)
          const t1 = performance.now()
          const isJson = !(data?.error === "Non-JSON response")
          const pass = res.ok && isJson
          return {
            name: "Weather (Mumbai)",
            status: pass ? "pass" : "fail",
            statusCode: res.status,
            detail: data,
            durationMs: Math.round(t1 - t0),
            note: isJson ? undefined : "Expected JSON; got non-JSON response",
          }
        },
      },
      {
        name: "Auth: Me (Unauth)",
        run: async (): Promise<TestResult> => {
          const t0 = performance.now()
          const res = await fetch("/api/auth/me", { cache: "no-store" })
          const data = await safeJson(res)
          const t1 = performance.now()
          // Passing condition: either 200 with user, or 401 unauth JSON error
          const pass = res.status === 401 || (res.ok && data?.user)
          return {
            name: "Auth: Me (Unauth)",
            status: pass ? "pass" : "fail",
            statusCode: res.status,
            detail: data,
            durationMs: Math.round(t1 - t0),
            note: res.status === 401 ? "Expected unauth in dev without token" : undefined,
          }
        },
      },
      {
        name: "Analysis: Analyze (Unauth)",
        run: async (): Promise<TestResult> => {
          const t0 = performance.now()
          const res = await fetch("/api/analysis/analyze", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ question: "Leaf spots on tomato", imageUrl: null, language: "en" }),
          })
          const data = await safeJson(res)
          const t1 = performance.now()
          const pass = res.status === 401 || (res.ok && data?.answer)
          return {
            name: "Analysis: Analyze (Unauth)",
            status: pass ? "pass" : "fail",
            statusCode: res.status,
            detail: data,
            durationMs: Math.round(t1 - t0),
            note: res.status === 401 ? "Protected route should require auth token" : undefined,
          }
        },
      },
      {
        name: "Analysis: History (Unauth)",
        run: async (): Promise<TestResult> => {
          const t0 = performance.now()
          const res = await fetch("/api/analysis/history", { cache: "no-store" })
          const data = await safeJson(res)
          const t1 = performance.now()
          const pass = res.status === 401 // protected
          return {
            name: "Analysis: History (Unauth)",
            status: pass ? "pass" : "fail",
            statusCode: res.status,
            detail: data,
            durationMs: Math.round(t1 - t0),
            note: "Protected route should respond 401 without token",
          }
        },
      },
      {
        name: "Search (Unauth)",
        run: async (): Promise<TestResult> => {
          const t0 = performance.now()
          const res = await fetch("/api/search/query", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ query: "powdery mildew treatment", topK: 3 }),
          })
          const data = await safeJson(res)
          const t1 = performance.now()
          const pass = res.status === 401 || (res.ok && (Array.isArray(data?.results) || !!data?.answer))
          return {
            name: "Search (Unauth)",
            status: pass ? "pass" : "fail",
            statusCode: res.status,
            detail: data,
            durationMs: Math.round(t1 - t0),
            note: res.status === 401 ? "Protected route should require auth token" : undefined,
          }
        },
      },
    ],
    [],
  )

  async function runAll() {
    setRunning(true)
    const out: TestResult[] = []
    for (const t of tests) {
      try {
        const r = await t.run()
        out.push(r)
      } catch (e) {
        out.push({
          name: t.name,
          status: "fail",
          detail: { error: (e as Error).message },
        })
      }
    }
    setResults(out)
    setRunning(false)
  }

  useEffect(() => {
    // Run automatically on first load
    runAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <main className="mx-auto max-w-3xl p-4 md:p-6">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold text-balance">Krishi AI – Project Health Check</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Runs live checks against backend routes and shows JSON responses. Use this to verify your environment setup.
        </p>
      </header>

      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={runAll}
          disabled={running}
          className="inline-flex h-10 px-4 items-center rounded-md bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {running ? "Running…" : "Run checks"}
        </button>
        <span className="text-xs text-muted-foreground">Make sure env vars are set in Project Settings.</span>
      </div>

      <ul className="space-y-3">
        {results.map((r, idx) => (
          <li key={idx} className="rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div className="font-medium">{r.name}</div>
              <div
                className={
                  r.status === "pass"
                    ? "rounded-full bg-emerald-100 text-emerald-700 text-xs px-2 py-1"
                    : r.status === "warn"
                      ? "rounded-full bg-amber-100 text-amber-700 text-xs px-2 py-1"
                      : "rounded-full bg-red-100 text-red-700 text-xs px-2 py-1"
                }
              >
                {r.status.toUpperCase()}
              </div>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {typeof r.durationMs === "number" ? `${r.durationMs} ms` : null}
              {r.statusCode ? ` • HTTP ${r.statusCode}` : null}
              {r.note ? ` • ${r.note}` : null}
            </div>
            <pre className="mt-2 max-h-40 overflow-auto rounded bg-muted p-2 text-xs">
              {JSON.stringify(r.detail, null, 2)}
            </pre>
          </li>
        ))}
      </ul>

      <section className="mt-6 text-sm text-muted-foreground">
        <h2 className="font-medium text-foreground mb-2">Troubleshooting</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>If “API Health” fails, confirm you saved environment variables in Project Settings and redeployed.</li>
          <li>If “Weather” fails, ensure /api/weather exists and returns JSON (Open‑Meteo or OpenWeather fallback).</li>
          <li>401 results on protected routes (Me, Analyze, History, Search) are expected without a token.</li>
          <li>After Signup/Login, re-run checks with Authorization headers to verify protected routes end-to-end.</li>
        </ul>
      </section>
    </main>
  )
}

import type { NextRequest } from "next/server"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const lat = Number(searchParams.get("lat"))
    const lon = Number(searchParams.get("lon"))
    const hourly = searchParams.get("hourly") || "temperature_2m,relative_humidity_2m,precipitation,cloudcover,wind_speed_10m,wind_direction_10m"
    const daily = searchParams.get("daily") || "temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max,wind_speed_10m_max"

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return Response.json({ error: "lat and lon are required numbers" }, { status: 400 })
    }

    const url = new URL("https://api.open-meteo.com/v1/forecast")
    url.searchParams.set("latitude", String(lat))
    url.searchParams.set("longitude", String(lon))
    url.searchParams.set("current_weather", "true")
    url.searchParams.set("hourly", hourly)
    url.searchParams.set("daily", daily)
    url.searchParams.set("timezone", "auto")

    const res = await fetch(url.toString(), { 
      cache: "no-store",
      headers: {
        'User-Agent': 'Krishi-AI/1.0'
      }
    })
    if (!res.ok) {
      const text = await res.text()
      console.error("Weather API error:", text)
      return Response.json({ error: "Weather provider error", details: text.slice(0, 300) }, { status: 502 })
    }
    const data = await res.json()
    return Response.json({ provider: "open-meteo", lat, lon, data }, { status: 200 })
  } catch (err: any) {
    return Response.json({ error: "Failed to fetch weather", details: err?.message }, { status: 500 })
  }
}

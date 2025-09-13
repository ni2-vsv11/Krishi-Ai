"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  Wind,
  Droplets,
  Thermometer,
  Eye,
  ArrowLeft,
  MapPin,
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
} from "lucide-react"
import Link from "next/link"

interface WeatherData {
  location: {
    name: string
    region: string
    country: string
    lat: number
    lon: number
  }
  current: {
    temp_c: number
    temp_f: number
    condition: {
      text: string
      icon: string
      code: number
    }
    wind_kph: number
    wind_dir: string
    pressure_mb: number
    precip_mm: number
    humidity: number
    cloud: number
    feelslike_c: number
    vis_km: number
    uv: number
  }
  forecast: {
    forecastday: Array<{
      date: string
      day: {
        maxtemp_c: number
        mintemp_c: number
        avgtemp_c: number
        maxwind_kph: number
        totalprecip_mm: number
        avghumidity: number
        condition: {
          text: string
          icon: string
        }
        uv: number
      }
      astro: {
        sunrise: string
        sunset: string
        moonrise: string
        moonset: string
      }
    }>
  }
  alerts?: Array<{
    headline: string
    msgtype: string
    severity: string
    urgency: string
    areas: string
    category: string
    certainty: string
    event: string
    note: string
    effective: string
    expires: string
    desc: string
    instruction: string
  }>
}

interface FarmingAdvice {
  irrigation: string
  planting: string
  harvesting: string
  pestControl: string
  general: string
}

export default function WeatherPage() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [farmingAdvice, setFarmingAdvice] = useState<FarmingAdvice | null>(null)
  const [location, setLocation] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    // Try to get user's location on load
    getCurrentLocationWeather()
  }, [])

  const getCurrentLocationWeather = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          fetchWeatherByCoords(latitude, longitude)
        },
        (error) => {
          console.error("Geolocation error:", error)
          // Fallback to a default location (Delhi, India)
          fetchWeatherByLocation("Delhi, India")
        },
      )
    } else {
      // Fallback to a default location
      fetchWeatherByLocation("Delhi, India")
    }
  }

  const fetchWeatherByCoords = async (lat: number, lon: number) => {
    setLoading(true)
    setError("")

    try {
      // Simulate API delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const mockData = getMockWeatherData(lat, lon)
      const mockAdvice = getMockFarmingAdvice()

      setWeatherData(mockData)
      setFarmingAdvice(mockAdvice)
      setLocation(`${mockData.location.name}, ${mockData.location.region}`)
    } catch (error) {
      console.error("Weather fetch failed:", error)
      setError("Failed to load weather data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const fetchWeatherByLocation = async (locationQuery: string) => {
    setLoading(true)
    setError("")

    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const mockData = getMockWeatherData(28.6139, 77.209) // Delhi coordinates as default
      const mockAdvice = getMockFarmingAdvice()

      // Update location name to match user input
      mockData.location.name = locationQuery.split(",")[0].trim()
      mockData.location.region = locationQuery.includes(",")
        ? locationQuery.split(",")[1]?.trim() || "Demo Region"
        : "Demo Region"

      setWeatherData(mockData)
      setFarmingAdvice(mockAdvice)
      setLocation(`${mockData.location.name}, ${mockData.location.region}`)
    } catch (error) {
      console.error("Weather fetch failed:", error)
      setError("Failed to load weather data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleLocationSearch = () => {
    if (location.trim()) {
      fetchWeatherByLocation(location)
    }
  }

  const getWeatherIcon = (condition: string, code: number) => {
    if (condition.toLowerCase().includes("rain")) return <CloudRain className="h-8 w-8" />
    if (condition.toLowerCase().includes("snow")) return <CloudSnow className="h-8 w-8" />
    if (condition.toLowerCase().includes("cloud")) return <Cloud className="h-8 w-8" />
    return <Sun className="h-8 w-8" />
  }

  const getUVLevel = (uv: number) => {
    if (uv <= 2) return { level: "Low", color: "text-green-600", bg: "bg-green-100" }
    if (uv <= 5) return { level: "Moderate", color: "text-yellow-600", bg: "bg-yellow-100" }
    if (uv <= 7) return { level: "High", color: "text-orange-600", bg: "bg-orange-100" }
    if (uv <= 10) return { level: "Very High", color: "text-red-600", bg: "bg-red-100" }
    return { level: "Extreme", color: "text-purple-600", bg: "bg-purple-100" }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    })
  }

  const getMockWeatherData = (lat: number, lon: number): WeatherData => {
    const currentHour = new Date().getHours()
    const isDay = currentHour >= 6 && currentHour < 18

    return {
      location: {
        name: "Your Location",
        region: "Demo Region",
        country: "India",
        lat: lat,
        lon: lon,
      },
      current: {
        temp_c: 25 + Math.floor(Math.random() * 10), // 25-35°C
        temp_f: 77 + Math.floor(Math.random() * 18), // Convert to F
        condition: {
          text: isDay ? "Partly Cloudy" : "Clear",
          icon: `//cdn.weatherapi.com/weather/64x64/${isDay ? "day" : "night"}/116.png`,
          code: 1003,
        },
        wind_kph: 8 + Math.floor(Math.random() * 12), // 8-20 km/h
        wind_dir: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.floor(Math.random() * 8)],
        pressure_mb: 1010 + Math.floor(Math.random() * 10), // 1010-1020
        precip_mm: Math.floor(Math.random() * 3), // 0-3mm
        humidity: 50 + Math.floor(Math.random() * 30), // 50-80%
        cloud: Math.floor(Math.random() * 50), // 0-50%
        feelslike_c: 27 + Math.floor(Math.random() * 8), // Feels like temp
        vis_km: 8 + Math.floor(Math.random() * 7), // 8-15km
        uv: isDay ? 3 + Math.floor(Math.random() * 6) : 0, // 3-9 during day, 0 at night
      },
      forecast: {
        forecastday: Array.from({ length: 7 }, (_, i) => {
          const date = new Date(Date.now() + i * 86400000)
          const baseTemp = 25 + Math.floor(Math.random() * 10)

          return {
            date: date.toISOString().split("T")[0],
            day: {
              maxtemp_c: baseTemp + 3 + Math.floor(Math.random() * 5),
              mintemp_c: baseTemp - 3 - Math.floor(Math.random() * 3),
              avgtemp_c: baseTemp,
              maxwind_kph: 10 + Math.floor(Math.random() * 15),
              totalprecip_mm: Math.floor(Math.random() * 8),
              avghumidity: 55 + Math.floor(Math.random() * 25),
              condition: {
                text: ["Sunny", "Partly Cloudy", "Cloudy", "Light Rain"][Math.floor(Math.random() * 4)],
                icon: "//cdn.weatherapi.com/weather/64x64/day/116.png",
              },
              uv: 3 + Math.floor(Math.random() * 6),
            },
            astro: {
              sunrise: "06:15 AM",
              sunset: "06:45 PM",
              moonrise: `${8 + Math.floor(Math.random() * 4)}:${15 + Math.floor(Math.random() * 45)} PM`,
              moonset: `${7 + Math.floor(Math.random() * 3)}:${Math.floor(Math.random() * 60)} AM`,
            },
          }
        }),
      },
    }
  }

  const getMockFarmingAdvice = (): FarmingAdvice => {
    return {
      irrigation:
        "Current weather conditions suggest moderate irrigation needs. With 65% humidity and partly cloudy skies, water your crops early morning or late evening to minimize evaporation.",
      planting:
        "Good conditions for planting heat-tolerant crops. The moderate temperature and humidity levels are suitable for sowing summer vegetables like tomatoes, peppers, and okra.",
      harvesting:
        "Ideal weather for harvesting mature crops. The dry conditions and moderate winds will help with proper drying and storage of harvested produce.",
      pestControl:
        "Monitor for increased pest activity due to moderate humidity. Apply organic neem-based pesticides during cooler parts of the day to protect beneficial insects.",
      general:
        "Overall favorable farming conditions. The partly cloudy weather provides good balance of sunlight and protection from extreme heat. Plan field activities during morning hours for best results.",
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Cloud className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold font-heading text-primary">Weather & Farming Insights</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Location Search */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="font-heading">Location</CardTitle>
            <CardDescription>Enter your location to get accurate weather data and farming advice</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Enter city, state, or coordinates..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleLocationSearch()}
                  className="pl-10"
                />
              </div>
              <Button onClick={handleLocationSearch} disabled={loading}>
                {loading ? "Loading..." : "Get Weather"}
              </Button>
              <Button variant="outline" onClick={getCurrentLocationWeather} disabled={loading}>
                Use My Location
              </Button>
            </div>
            {error && <p className="text-destructive text-sm mt-2">{error}</p>}
          </CardContent>
        </Card>

        {weatherData && (
          <div className="space-y-6">
            {/* Weather Alerts */}
            {weatherData.alerts && weatherData.alerts.length > 0 && (
              <Card className="border-destructive/50 bg-destructive/5">
                <CardHeader>
                  <CardTitle className="font-heading flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    Weather Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {weatherData.alerts.map((alert, index) => (
                      <div key={index} className="border border-destructive/20 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="destructive">{alert.severity}</Badge>
                          <Badge variant="outline">{alert.event}</Badge>
                        </div>
                        <h4 className="font-semibold mb-1">{alert.headline}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{alert.desc}</p>
                        {alert.instruction && (
                          <p className="text-sm font-medium text-destructive">{alert.instruction}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Current Weather */}
            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="font-heading">Current Weather</CardTitle>
                  <CardDescription>
                    {weatherData.location.name}, {weatherData.location.region}, {weatherData.location.country}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="text-primary">
                        {getWeatherIcon(weatherData.current.condition.text, weatherData.current.condition.code)}
                      </div>
                      <div>
                        <div className="text-4xl font-bold text-foreground">
                          {Math.round(weatherData.current.temp_c)}°C
                        </div>
                        <div className="text-muted-foreground">{weatherData.current.condition.text}</div>
                        <div className="text-sm text-muted-foreground">
                          Feels like {Math.round(weatherData.current.feelslike_c)}°C
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-center gap-2">
                      <Wind className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">{weatherData.current.wind_kph} km/h</div>
                        <div className="text-xs text-muted-foreground">{weatherData.current.wind_dir}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">{weatherData.current.humidity}%</div>
                        <div className="text-xs text-muted-foreground">Humidity</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">{weatherData.current.vis_km} km</div>
                        <div className="text-xs text-muted-foreground">Visibility</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Thermometer className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">{weatherData.current.pressure_mb} mb</div>
                        <div className="text-xs text-muted-foreground">Pressure</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <CloudRain className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">{weatherData.current.precip_mm} mm</div>
                        <div className="text-xs text-muted-foreground">Precipitation</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Sun className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">UV {weatherData.current.uv}</div>
                        <div className="text-xs text-muted-foreground">
                          <span className={getUVLevel(weatherData.current.uv).color}>
                            {getUVLevel(weatherData.current.uv).level}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Today's Astronomy */}
              {weatherData.forecast.forecastday[0] && (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading">Sun & Moon</CardTitle>
                    <CardDescription>Astronomical data for today</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sun className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm">Sunrise</span>
                      </div>
                      <span className="text-sm font-medium">{weatherData.forecast.forecastday[0].astro.sunrise}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sun className="h-4 w-4 text-orange-500" />
                        <span className="text-sm">Sunset</span>
                      </div>
                      <span className="text-sm font-medium">{weatherData.forecast.forecastday[0].astro.sunset}</span>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 rounded-full bg-gray-300" />
                        <span className="text-sm">Moonrise</span>
                      </div>
                      <span className="text-sm font-medium">{weatherData.forecast.forecastday[0].astro.moonrise}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 rounded-full bg-gray-400" />
                        <span className="text-sm">Moonset</span>
                      </div>
                      <span className="text-sm font-medium">{weatherData.forecast.forecastday[0].astro.moonset}</span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* 7-Day Forecast */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  7-Day Forecast
                </CardTitle>
                <CardDescription>Extended weather forecast for farming planning</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {weatherData.forecast.forecastday.map((day, index) => (
                    <div
                      key={day.date}
                      className="flex items-center justify-between p-3 rounded-lg border border-border"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-sm font-medium w-16">{index === 0 ? "Today" : formatDate(day.date)}</div>
                        <div className="text-primary">{getWeatherIcon(day.day.condition.text, 0)}</div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">{day.day.condition.text}</div>
                          <div className="text-xs text-muted-foreground">
                            Humidity: {day.day.avghumidity}% • UV: {day.day.uv}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3 text-red-500" />
                          <span>{Math.round(day.day.maxtemp_c)}°</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingDown className="h-3 w-3 text-blue-500" />
                          <span>{Math.round(day.day.mintemp_c)}°</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CloudRain className="h-3 w-3 text-blue-600" />
                          <span>{day.day.totalprecip_mm}mm</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Farming Advice */}
            {farmingAdvice && (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="font-heading flex items-center gap-2 text-primary">
                    <Sun className="h-5 w-5" />
                    Weather-Based Farming Advice
                  </CardTitle>
                  <CardDescription>AI-generated recommendations based on current weather conditions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Irrigation</h4>
                      <p className="text-sm text-foreground leading-relaxed mb-4">{farmingAdvice.irrigation}</p>

                      <h4 className="font-semibold text-foreground mb-2">Planting</h4>
                      <p className="text-sm text-foreground leading-relaxed">{farmingAdvice.planting}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">Harvesting</h4>
                      <p className="text-sm text-foreground leading-relaxed mb-4">{farmingAdvice.harvesting}</p>

                      <h4 className="font-semibold text-foreground mb-2">Pest Control</h4>
                      <p className="text-sm text-foreground leading-relaxed">{farmingAdvice.pestControl}</p>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div>
                    <h4 className="font-semibold text-foreground mb-2">General Advice</h4>
                    <p className="text-sm text-foreground leading-relaxed">{farmingAdvice.general}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Empty State */}
        {!weatherData && !loading && (
          <Card>
            <CardContent className="text-center py-12">
              <Cloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Weather Information</h3>
              <p className="text-muted-foreground mb-4">
                Enter your location to get detailed weather information and farming advice.
              </p>
              <Button onClick={getCurrentLocationWeather}>Use My Current Location</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

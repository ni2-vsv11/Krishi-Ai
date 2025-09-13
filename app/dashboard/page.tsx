"use client"

import { useRef } from "react"
import { useState } from "react"
import type React from "react"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Camera,
  Upload,
  MessageSquare,
  History,
  Search,
  Cloud,
  Leaf,
  User,
  Languages,
  Video,
  Mic,
  MicOff,
  Square,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function DashboardPage() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageQuestion, setImageQuestion] = useState("")
  const [askQuestion, setAskQuestion] = useState("")
  const [language, setLanguage] = useState("english")
  const [aiResponse, setAiResponse] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [weatherData, setWeatherData] = useState<any>(null)
  const [weatherLoading, setWeatherLoading] = useState(false)

  const [isCameraActive, setIsCameraActive] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    fetchCurrentWeather()

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [stream])

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }, // Use back camera on mobile
        audio: false,
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
      setIsCameraActive(true)
    } catch (error) {
      console.error("Camera access failed:", error)
      alert("Camera access denied. Please allow camera permissions and try again.")
    }
  }

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }
    setIsCameraActive(false)
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current
      const video = videoRef.current
      const context = canvas.getContext("2d")

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      if (context) {
        context.drawImage(video, 0, 0)
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" })
              setSelectedImage(file)
              setImagePreview(canvas.toDataURL())
              stopCamera()
            }
          },
          "image/jpeg",
          0.8,
        )
      }
    }
  }

  const startVoiceRecording = async (onTranscribed: (text: string) => void) => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(mediaStream)
      const audioChunks: BlobPart[] = []

      recorder.ondataavailable = (event) => {
        audioChunks.push(event.data)
      }

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: "audio/wav" })
        setAudioBlob(audioBlob)
        mediaStream.getTracks().forEach((track) => track.stop())

        // Convert speech to text (mock implementation)
        convertSpeechToText(audioBlob, onTranscribed)
      }

      recorder.start()
      setMediaRecorder(recorder)
      setIsRecording(true)
    } catch (error) {
      console.error("Microphone access failed:", error)
      alert("Microphone access denied. Please allow microphone permissions and try again.")
    }
  }

  const stopVoiceRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop()
      setIsRecording(false)
      setMediaRecorder(null)
    }
  }

  const convertSpeechToText = async (audioBlob: Blob, onTranscribed: (text: string) => void) => {
    // Mock implementation - in real app, would send to speech-to-text API
    setLoading(true)

    // Simulate API call delay
    setTimeout(() => {
      const mockTranscriptions = [
        "My tomato plants have yellow spots on the leaves. What could be causing this?",
        "When is the best time to plant wheat in Maharashtra?",
        "How much water should I give to my cotton crop?",
        "My corn plants are not growing well. Can you help me?",
        "What fertilizer should I use for better potato yield?",
      ]

      const randomTranscription = mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)]
      onTranscribed(randomTranscription)
      setLoading(false)
    }, 2000)
  }

  const fetchCurrentWeather = async () => {
    setWeatherLoading(true)
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            try {
              const { latitude, longitude } = pos.coords
              const res = await fetch(`/api/weather?lat=${latitude}&lon=${longitude}`)
              const json = await res.json()
              const d = json?.data
              if (d?.current_weather) {
                setWeatherData({
                  location: { name: "Your Location", region: "" },
                  current: {
                    temp_c: d.current_weather.temperature,
                    condition: { text: `Winds ${d.current_weather.windspeed} km/h` },
                    humidity: d.hourly?.relative_humidity_2m?.[0] ?? 0,
                    wind_kph: d.current_weather.windspeed,
                  },
                })
              }
            } finally {
              setWeatherLoading(false)
            }
          },
          () => setWeatherLoading(false),
          { enableHighAccuracy: true, timeout: 8000 },
        )
      } else {
        setWeatherLoading(false)
      }
    } catch (error) {
      console.error("Weather fetch failed:", error)
      setWeatherLoading(false)
    }
  }

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedImage(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
        // Clear previous AI result when a new image is chosen
        setAiResponse(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleImageUpload = async () => {
    if (!selectedImage) return

    setLoading(true)
    try {
      console.log("Starting photo analysis...", { 
        hasImage: !!selectedImage, 
        hasPreview: !!imagePreview,
        question: imageQuestion,
        language,
        imagePreviewLength: imagePreview?.length,
        sessionId: Date.now()
      })
      
      // Send base64 to backend and let it upload to Cloudinary for a stable URL
      const res = await fetch("/api/analysis/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: imagePreview, question: imageQuestion, language }),
      })
      
      console.log("Photo analysis response status:", res.status)
      const json = await res.json()
      console.log("Photo analysis response:", { 
        usedBase64: json.usedBase64, 
        hasImageUrl: !!json.imageUrl,
        timestamp: json.timestamp,
        aiTextLength: json.aiText?.length,
        imageUrl: json.imageUrl?.substring(0, 50) + "...",
        aiTextStart: json.aiText?.substring(0, 100) + "..."
      })
      
      if (!res.ok) throw new Error(json?.error || "Photo analysis failed")
      setAiResponse({ aiText: json.aiText })
      setLoading(false)
    } catch (error) {
      console.error("Upload failed:", error)
      setLoading(false)
    }
  }

  const handleQuestionSubmit = async () => {
    if (!askQuestion.trim()) return

    setLoading(true)
    try {
      const res = await fetch("/api/analysis/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: askQuestion, language }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || "Analysis failed")
      setAiResponse({ aiText: json.aiText })
      setLoading(false)
    } catch (error) {
      console.error("Question submission failed:", error)
      setLoading(false)
    }
  }

  const languageOptions = [
    { value: "english", label: "English", flag: "🇺🇸" },
    { value: "hindi", label: "हिंदी", flag: "🇮🇳" },
    { value: "marathi", label: "मराठी", flag: "🇮🇳" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Leaf className="h-6 w-6 md:h-8 md:w-8 text-primary" />
              <h1 className="text-lg md:text-2xl font-bold font-heading text-primary">Krishi AI</h1>
            </div>

            <div className="flex items-center gap-1 md:gap-2">
              {/* Language Selector */}
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-24 md:w-32 h-9 md:h-10">
                  <Languages className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languageOptions.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      <span className="flex items-center gap-2">
                        <span className="text-xs md:text-sm">{lang.flag}</span>
                        <span className="text-xs md:text-sm">{lang.label}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" className="h-9 md:h-10 px-2 md:px-3 bg-transparent">
                <User className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                <span className="hidden sm:inline">Profile</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-4 md:py-6">
        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            {/* Welcome Card */}
            <Card className="overflow-hidden">
              <div className="relative h-32 bg-gradient-to-r from-primary/10 to-secondary/10">
                <img
                  src="/lush-green-field-farming.png"
                  alt="Farm Dashboard"
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent"></div>
              </div>
              <CardHeader className="pb-4 md:pb-6">
                <CardTitle className="font-heading text-xl md:text-2xl">Welcome to Your Farm Dashboard</CardTitle>
                <CardDescription className="text-sm md:text-base">
                  Upload crop images, use live camera, or ask questions with voice input to get AI-powered farming
                  advice
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Image Upload Section */}
            <Card>
              <CardHeader className="pb-4 md:pb-6">
                <CardTitle className="font-heading flex items-center gap-2 text-lg md:text-xl">
                  <Camera className="h-4 w-4 md:h-5 md:w-5" />
                  Crop Image Analysis
                </CardTitle>
                <CardDescription className="text-sm md:text-base">
                  Upload a photo, use live camera, or capture in real-time for instant AI diagnosis
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 md:space-y-6">
                <div className="space-y-4 md:space-y-6">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />

                  {isCameraActive ? (
                    <div className="relative">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-48 md:h-64 object-cover rounded-lg border border-border bg-black"
                      />
                      <canvas ref={canvasRef} className="hidden" />
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                        <Button
                          onClick={capturePhoto}
                          className="h-12 w-12 rounded-full bg-white text-black hover:bg-gray-100"
                        >
                          <Camera className="h-6 w-6" />
                        </Button>
                        <Button
                          onClick={stopCamera}
                          variant="outline"
                          className="h-12 w-12 rounded-full bg-red-500 text-white hover:bg-red-600 border-red-500"
                        >
                          <Square className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : imagePreview ? (
                    <div className="relative">
                      <Image
                        src={imagePreview || "/placeholder.svg"}
                        alt="Selected crop"
                        width={400}
                        height={300}
                        className="w-full h-48 md:h-64 object-cover rounded-lg border border-border"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedImage(null)
                          setImagePreview(null)
                        }}
                        className="absolute top-2 right-2 h-8 w-16 md:h-9 md:w-auto text-xs md:text-sm"
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-border rounded-lg p-6 md:p-8 text-center cursor-pointer hover:border-primary transition-colors touch-manipulation relative overflow-hidden"
                      >
                        <div className="absolute inset-0 opacity-5">
                          <img src="/placeholder-v6xvc.png" alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="relative z-10">
                          <Upload className="h-10 w-10 md:h-12 md:w-12 text-muted-foreground mx-auto mb-3 md:mb-4" />
                          <p className="text-base md:text-lg font-medium text-foreground mb-2">Upload Crop Image</p>
                          <p className="text-sm md:text-base text-muted-foreground">Tap to select or drag and drop</p>
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <Button
                          onClick={startCamera}
                          variant="outline"
                          className="h-14 md:h-12 px-6 text-lg md:text-base font-semibold touch-manipulation bg-transparent"
                        >
                          <Video className="h-5 w-5 mr-2" />
                          Use Live Camera
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 md:space-y-3">
                    <Label htmlFor="crop-question" className="text-sm md:text-base">
                      Additional Question (Optional)
                    </Label>
                    <div className="relative">
                      <Textarea
                        id="crop-question"
                        placeholder="Describe what you're seeing or ask a specific question about your crop..."
                        value={imageQuestion}
                        onChange={(e) => setImageQuestion(e.target.value)}
                        className="min-h-24 md:min-h-20 text-base md:text-sm resize-none pr-12"
                      />
                      <Button
                        onClick={isRecording ? stopVoiceRecording : () => startVoiceRecording(setImageQuestion)}
                        variant="ghost"
                        size="sm"
                        className={`absolute top-2 right-2 h-8 w-8 p-0 ${isRecording ? "text-red-500 animate-pulse" : "text-muted-foreground hover:text-primary"}`}
                        disabled={loading}
                      >
                        {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      </Button>
                    </div>
                    {isRecording && (
                      <p className="text-sm text-red-500 animate-pulse">🔴 Recording... Tap mic to stop</p>
                    )}
                    {audioBlob && !isRecording && (
                      <p className="text-sm text-green-600">✓ Voice recorded successfully</p>
                    )}
                  </div>

                  <Button
                    onClick={handleImageUpload}
                    disabled={!selectedImage || loading}
                    className="w-full h-14 md:h-12 text-lg md:text-base font-semibold touch-manipulation"
                  >
                    {loading ? "Analyzing..." : "Analyze Crop"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Question Only Section */}
            <Card>
              <CardHeader className="pb-4 md:pb-6">
                <CardTitle className="font-heading flex items-center gap-2 text-lg md:text-xl">
                  <MessageSquare className="h-4 w-4 md:h-5 md:w-5" />
                  Ask Farming Question
                </CardTitle>
                <CardDescription className="text-sm md:text-base">
                  Get expert advice by typing or using voice input
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 md:space-y-6">
                <div className="space-y-2 md:space-y-3">
                  <Label htmlFor="question-only" className="text-sm md:text-base">
                    Your Question
                  </Label>
                  <div className="relative">
                    <Textarea
                      id="question-only"
                      placeholder="Ask about crop diseases, fertilizers, weather, planting schedules, or any farming topic..."
                      value={askQuestion}
                      onChange={(e) => setAskQuestion(e.target.value)}
                      className="min-h-28 md:min-h-24 text-base md:text-sm resize-none pr-12"
                    />
                    <Button
                      onClick={isRecording ? stopVoiceRecording : () => startVoiceRecording(setAskQuestion)}
                      variant="ghost"
                      size="sm"
                      className={`absolute top-2 right-2 h-8 w-8 p-0 ${isRecording ? "text-red-500 animate-pulse" : "text-muted-foreground hover:text-primary"}`}
                      disabled={loading}
                    >
                      {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </Button>
                  </div>
                  {isRecording && <p className="text-sm text-red-500 animate-pulse">🔴 Recording... Tap mic to stop</p>}
                </div>
                <Button
                  onClick={handleQuestionSubmit}
                  disabled={!askQuestion.trim() || loading}
                  className="w-full h-14 md:h-12 text-lg md:text-base font-semibold touch-manipulation"
                >
                  {loading ? "Getting Answer..." : "Ask Question"}
                </Button>
              </CardContent>
            </Card>

            {/* AI Response Card */}
            {aiResponse && (
              <Card className="border-primary/20 bg-primary/5 overflow-hidden">
                <div className="relative h-16 bg-gradient-to-r from-primary/20 to-secondary/20">
                  <img
                    src="/ai-plant-health-analysis.png"
                    alt="AI Analysis"
                    className="w-full h-full object-cover opacity-40"
                  />
                </div>
                <CardHeader className="pb-4 md:pb-6">
                  <CardTitle className="font-heading flex items-center gap-2 text-primary text-lg md:text-xl">
                    <Leaf className="h-4 w-4 md:h-5 md:w-5" />
                    AI Analysis Result
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 md:space-y-6">
                  {aiResponse.aiText ? (
                    <div className="prose prose-sm max-w-none dark:prose-invert whitespace-pre-wrap text-foreground text-sm md:text-base">
                      {aiResponse.aiText}
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">No response yet.</div>
                  )}

                  <Separator />

                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-10 md:h-9 text-sm touch-manipulation bg-transparent"
                    >
                      Save Analysis
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-10 md:h-9 text-sm touch-manipulation bg-transparent"
                    >
                      Share
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4 md:space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-4 md:pb-6">
                <CardTitle className="font-heading text-lg md:text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 md:space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start h-12 md:h-12 bg-transparent text-base md:text-sm touch-manipulation"
                  asChild
                >
                  <Link href="/dashboard/history">
                    <History className="h-4 w-4 md:h-4 md:w-4 mr-3 md:mr-2" />
                    View History
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start h-12 md:h-12 bg-transparent text-base md:text-sm touch-manipulation"
                  asChild
                >
                  <Link href="/dashboard/search">
                    <Search className="h-4 w-4 md:h-4 md:w-4 mr-3 md:mr-2" />
                    Knowledge Search
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start h-12 md:h-12 bg-transparent text-base md:text-sm touch-manipulation"
                  asChild
                >
                  <Link href="/dashboard/weather">
                    <Cloud className="h-4 w-4 md:h-4 md:w-4 mr-3 md:mr-2" />
                    Weather Info
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Weather Widget */}
            <Card className="overflow-hidden">
              <div className="relative h-20 bg-gradient-to-r from-blue-500/10 to-green-500/10">
                <img
                  src="/agricultural-landscape-sky.png"
                  alt="Weather Background"
                  className="w-full h-full object-cover opacity-30"
                />
              </div>
              <CardHeader className="pb-4 md:pb-6 -mt-6 relative z-10">
                <CardTitle className="font-heading flex items-center gap-2 text-lg md:text-base bg-card/90 backdrop-blur-sm rounded-lg px-3 py-2 w-fit">
                  <Cloud className="h-4 w-4 md:h-5 md:w-5" />
                  {weatherData ? "Current Weather" : "Today's Weather"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weatherLoading ? (
                  <div className="text-center py-6 md:py-4">
                    <div className="text-base md:text-sm text-muted-foreground">Loading weather...</div>
                  </div>
                ) : weatherData ? (
                  <div className="text-center py-6 md:py-4">
                    <div className="text-4xl md:text-3xl font-bold text-primary mb-3 md:mb-2">
                      {Math.round(weatherData.current.temp_c)}°C
                    </div>
                    <p className="text-muted-foreground mb-2 text-base md:text-sm">
                      {weatherData.current.condition.text}
                    </p>
                    <p className="text-sm md:text-xs text-muted-foreground mb-4 md:mb-3">
                      {weatherData.location.name}, {weatherData.location.region}
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-base md:text-sm mb-4 md:mb-3">
                      <div>
                        <p className="text-muted-foreground">Humidity</p>
                        <p className="font-semibold">{weatherData.current.humidity}%</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Wind</p>
                        <p className="font-semibold">{weatherData.current.wind_kph} km/h</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-10 md:h-9 bg-transparent text-sm touch-manipulation"
                      asChild
                    >
                      <Link href="/dashboard/weather">View Detailed Forecast</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-6 md:py-4">
                    <div className="text-4xl md:text-3xl font-bold text-primary mb-3 md:mb-2">--°C</div>
                    <p className="text-muted-foreground mb-2 text-base md:text-sm">Weather Unavailable</p>
                    <div className="grid grid-cols-2 gap-4 text-base md:text-sm mb-4 md:mb-3">
                      <div>
                        <p className="text-muted-foreground">Humidity</p>
                        <p className="font-semibold">--%</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Wind</p>
                        <p className="font-semibold">-- km/h</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-10 md:h-9 bg-transparent text-sm touch-manipulation"
                      asChild
                    >
                      <Link href="/dashboard/weather">Check Weather</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader className="pb-4 md:pb-6">
                <CardTitle className="font-heading text-lg md:text-base">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 md:space-y-3 text-base md:text-sm">
                  <div className="flex items-center gap-3 md:gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
                    <span className="text-muted-foreground">Analyzed tomato leaf disease</span>
                  </div>
                  <div className="flex items-center gap-3 md:gap-2">
                    <div className="w-2 h-2 bg-secondary rounded-full flex-shrink-0"></div>
                    <span className="text-muted-foreground">Asked about fertilizer timing</span>
                  </div>
                  <div className="flex items-center gap-3 md:gap-2">
                    <div className="w-2 h-2 bg-accent rounded-full flex-shrink-0"></div>
                    <span className="text-muted-foreground">Checked weather forecast</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

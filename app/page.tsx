"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Leaf, Users, Brain, Smartphone, ArrowRight, Sparkles, TrendingUp } from "lucide-react"
import { useEffect, useState } from "react"

export default function HomePage() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-20 h-20 bg-primary/10 rounded-full animate-bounce delay-1000"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-secondary/10 rounded-full animate-bounce delay-2000"></div>
          <div className="absolute bottom-40 left-20 w-12 h-12 bg-accent/10 rounded-full animate-bounce delay-3000"></div>
          <div className="absolute top-60 left-1/2 w-8 h-8 bg-primary/20 rounded-full animate-ping delay-500"></div>
        </div>

        <div
          className={`max-w-4xl mx-auto relative z-10 transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <div className="relative mb-8 group">
            <img
              src="/indian-farmer-smartphone.png"
              alt="Smart farming with AI technology"
              className="w-full h-64 md:h-96 object-cover rounded-3xl shadow-2xl transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent rounded-3xl"></div>
            <div className="absolute bottom-6 left-6 text-left">
              <p className="text-white/90 text-sm md:text-base font-medium flex items-center gap-2">
                <Sparkles className="h-4 w-4 animate-pulse" />
                Empowering Indian Farmers
              </p>
            </div>
            <div className="absolute -top-4 -right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium animate-pulse">
              AI Powered
            </div>
          </div>

          <h2 className="text-4xl md:text-7xl font-bold font-heading text-foreground mb-6 leading-tight">
            Smart Farming with{" "}
            <span className="text-primary bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent animate-pulse">
              AI Technology
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed max-w-3xl mx-auto">
            Get instant crop diagnosis, expert farming advice, and weather insights powered by artificial intelligence.
            <span className="block mt-2 text-primary font-semibold">Designed specifically for Indian farmers.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button
              size="lg"
              className="text-lg px-8 py-6 group hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              asChild
            >
              <Link href="/auth/signup">
                Start Farming Smarter
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 bg-transparent hover:scale-105 transition-all duration-300"
              asChild
            >
              <Link href="/auth/login">Farmer Login</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto">
            <div className="text-center p-4 rounded-2xl bg-card/50 backdrop-blur-sm border border-border hover:scale-105 transition-transform duration-300">
              <div className="text-2xl font-bold text-primary mb-1">10,000+</div>
              <div className="text-sm text-muted-foreground">Farmers Helped</div>
            </div>
            <div className="text-center p-4 rounded-2xl bg-card/50 backdrop-blur-sm border border-border hover:scale-105 transition-transform duration-300">
              <div className="text-2xl font-bold text-primary mb-1">95%</div>
              <div className="text-sm text-muted-foreground">Accuracy Rate</div>
            </div>
            <div className="text-center p-4 rounded-2xl bg-card/50 backdrop-blur-sm border border-border hover:scale-105 transition-transform duration-300">
              <div className="text-2xl font-bold text-primary mb-1">24/7</div>
              <div className="text-sm text-muted-foreground">AI Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl md:text-4xl font-bold font-heading text-foreground mb-4">
            Powerful Features for Modern Farming
          </h3>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Everything you need to diagnose crop issues, get expert advice, and make informed farming decisions.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-border hover:shadow-xl transition-all duration-300 overflow-hidden group hover:scale-105 hover:-translate-y-2">
            <div className="h-40 bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden">
              <img
                src="/ai-crop-disease-analysis.png"
                alt="AI Crop Analysis"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
            <CardHeader className="text-center">
              <Brain className="h-12 w-12 text-primary mx-auto mb-4 group-hover:animate-pulse" />
              <CardTitle className="font-heading">AI Crop Doctor</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Upload crop images and get instant AI-powered diagnosis with treatment recommendations.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-xl transition-all duration-300 overflow-hidden group hover:scale-105 hover:-translate-y-2">
            <div className="h-40 bg-gradient-to-br from-secondary/10 to-secondary/5 relative overflow-hidden">
              <img
                src="/lush-green-field-farming.png"
                alt="Mobile First Design"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
            <CardHeader className="text-center">
              <Smartphone className="h-12 w-12 text-primary mx-auto mb-4 group-hover:animate-pulse" />
              <CardTitle className="font-heading">Mobile First</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Designed for mobile devices with large buttons and touch-friendly interface.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-xl transition-all duration-300 overflow-hidden group hover:scale-105 hover:-translate-y-2">
            <div className="h-40 bg-gradient-to-br from-accent/10 to-accent/5 relative overflow-hidden">
              <img
                src="/indian-farmers-using-app.png"
                alt="Multi-Language Support"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
            <CardHeader className="text-center">
              <Users className="h-12 w-12 text-primary mx-auto mb-4 group-hover:animate-pulse" />
              <CardTitle className="font-heading">Multi-Language</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Available in English, Hindi, and Marathi to serve farmers across India.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-xl transition-all duration-300 overflow-hidden group hover:scale-105 hover:-translate-y-2">
            <div className="h-40 bg-gradient-to-br from-primary/10 to-secondary/5 relative overflow-hidden">
              <img
                src="/weather-forecast-field.png"
                alt="Weather Insights"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
            <CardHeader className="text-center">
              <TrendingUp className="h-12 w-12 text-primary mx-auto mb-4 group-hover:animate-pulse" />
              <CardTitle className="font-heading">Weather Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Real-time weather data and forecasts to help plan your farming activities.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 bg-card/30 rounded-3xl mx-4 mb-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold font-heading text-foreground mb-4">Trusted by Farmers Across India</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6 rounded-2xl bg-background/50 border border-border">
            <div className="w-16 h-16 bg-primary/10 rounded-full mx-auto mb-4 flex items-center justify-center">
              <Leaf className="h-8 w-8 text-primary" />
            </div>
            <p className="text-muted-foreground mb-4">
              "Krishi AI helped me identify crop disease early and saved my harvest!"
            </p>
            <p className="font-semibold text-foreground">- Rajesh Kumar, Maharashtra</p>
          </div>
          <div className="text-center p-6 rounded-2xl bg-background/50 border border-border">
            <div className="w-16 h-16 bg-primary/10 rounded-full mx-auto mb-4 flex items-center justify-center">
              <Brain className="h-8 w-8 text-primary" />
            </div>
            <p className="text-muted-foreground mb-4">"The AI recommendations increased my crop yield by 30%."</p>
            <p className="font-semibold text-foreground">- Priya Sharma, Punjab</p>
          </div>
          <div className="text-center p-6 rounded-2xl bg-background/50 border border-border">
            <div className="w-16 h-16 bg-primary/10 rounded-full mx-auto mb-4 flex items-center justify-center">
              <Smartphone className="h-8 w-8 text-primary" />
            </div>
            <p className="text-muted-foreground mb-4">"Easy to use on my phone, even in the fields!"</p>
            <p className="font-semibold text-foreground">- Amit Patel, Gujarat</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 mt-16">
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="h-6 w-6 text-primary animate-pulse" />
            <span className="text-lg font-bold font-heading text-primary">Krishi AI</span>
          </div>
          <p className="text-muted-foreground">
            Empowering Indian farmers with AI technology for better crop management.
          </p>
        </div>
      </footer>
    </div>
  )
}

"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Search, ArrowLeft, Brain, BookOpen, Lightbulb, Loader2 } from "lucide-react"
import Link from "next/link"

interface SearchResult {
  _id: string
  title: string
  content: string
  cropType: string
  category: string
  relevanceScore: number
  source: string
}

interface KnowledgeResponse {
  query: string
  aiAnswer: string
  relatedCases: SearchResult[]
  suggestions: string[]
}

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [searchResults, setSearchResults] = useState<KnowledgeResponse | null>(null)
  const [searchHistory, setSearchHistory] = useState<string[]>([])

  const handleSearch = async () => {
    if (!query.trim()) return

    setLoading(true)
    try {
      // API call: POST /search/query
      const response = await fetch("/api/search/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ query }),
      })

      if (response.ok) {
        const data = await response.json()
        setSearchResults(data)

        // Add to search history
        setSearchHistory((prev) => {
          const newHistory = [query, ...prev.filter((item) => item !== query)].slice(0, 5)
          return newHistory
        })
      }
    } catch (error) {
      console.error("Search failed:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  const popularQueries = [
    "How to treat tomato blight?",
    "Best fertilizer for wheat crop",
    "Pest control for cotton plants",
    "When to harvest rice?",
    "Organic farming techniques",
    "Soil pH management",
    "Irrigation scheduling",
    "Crop rotation benefits",
  ]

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
              <Search className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold font-heading text-primary">Knowledge Search</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Search Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="font-heading">Ask Any Farming Question</CardTitle>
              <CardDescription>
                Search through our knowledge base of farming cases and get AI-powered answers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="search-query">Your Question</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search-query"
                      placeholder="Ask about crop diseases, fertilizers, pest control, farming techniques..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pl-10 h-12 text-lg"
                    />
                  </div>
                  <Button onClick={handleSearch} disabled={loading || !query.trim()} className="h-12 px-8">
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4 mr-2" />
                        Search
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Search History */}
              {searchHistory.length > 0 && (
                <div>
                  <Label className="text-sm text-muted-foreground">Recent Searches</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {searchHistory.map((historyQuery, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => setQuery(historyQuery)}
                        className="text-xs"
                      >
                        {historyQuery}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Queries */}
              <div>
                <Label className="text-sm text-muted-foreground">Popular Questions</Label>
                <div className="grid md:grid-cols-2 gap-2 mt-2">
                  {popularQueries.map((popularQuery, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      onClick={() => setQuery(popularQuery)}
                      className="justify-start text-left h-auto py-2 px-3 text-sm"
                    >
                      {popularQuery}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Search Results */}
          {searchResults && (
            <div className="space-y-6">
              {/* AI Answer */}
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="font-heading flex items-center gap-2 text-primary">
                    <Brain className="h-5 w-5" />
                    AI Answer
                  </CardTitle>
                  <CardDescription>AI-generated response based on farming knowledge</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-background/50 rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-2">
                        <strong>Your Question:</strong> {searchResults.query}
                      </p>
                      <div className="prose prose-sm max-w-none">
                        <p className="text-foreground leading-relaxed whitespace-pre-wrap">{searchResults.aiAnswer}</p>
                      </div>
                    </div>

                    {searchResults.suggestions && searchResults.suggestions.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                          <Lightbulb className="h-4 w-4" />
                          Related Suggestions
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {searchResults.suggestions.map((suggestion, index) => (
                            <Button
                              key={index}
                              variant="outline"
                              size="sm"
                              onClick={() => setQuery(suggestion)}
                              className="text-xs"
                            >
                              {suggestion}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Related Cases */}
              {searchResults.relatedCases && searchResults.relatedCases.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Related Cases from Knowledge Base
                    </CardTitle>
                    <CardDescription>Similar cases and solutions from our farming database</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {searchResults.relatedCases.map((case_item, index) => (
                        <div key={case_item._id} className="border border-border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline">{case_item.cropType}</Badge>
                                <Badge variant="secondary">{case_item.category}</Badge>
                                <span className="text-xs text-muted-foreground">
                                  {Math.round(case_item.relevanceScore * 100)}% match
                                </span>
                              </div>
                              <h4 className="font-semibold text-foreground mb-2">{case_item.title}</h4>
                            </div>
                          </div>

                          <p className="text-foreground leading-relaxed mb-3">
                            {case_item.content.length > 300
                              ? `${case_item.content.substring(0, 300)}...`
                              : case_item.content}
                          </p>

                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Source: {case_item.source}</span>
                            <Button variant="ghost" size="sm" className="h-auto p-0 text-primary">
                              Read More
                            </Button>
                          </div>

                          {index < searchResults.relatedCases.length - 1 && <Separator className="mt-4" />}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Empty State */}
          {!searchResults && !loading && (
            <Card>
              <CardContent className="text-center py-12">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Search Farming Knowledge</h3>
                <p className="text-muted-foreground mb-4">
                  Ask any question about farming, crops, diseases, or agricultural techniques.
                </p>
                <p className="text-sm text-muted-foreground">
                  Our AI will search through thousands of farming cases and provide you with expert answers.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

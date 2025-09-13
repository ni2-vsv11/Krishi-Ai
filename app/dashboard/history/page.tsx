"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { History, Search, Filter, CalendarIcon, ArrowLeft, Download, Eye } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

interface AnalysisRecord {
  _id: string
  cropType: string
  diagnosis: string
  recommendations: string[]
  severity: "low" | "medium" | "high"
  language: string
  imageUrl?: string
  question?: string
  createdAt: string
}

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([])
  const [filteredAnalyses, setFilteredAnalyses] = useState<AnalysisRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [cropFilter, setCropFilter] = useState("all")
  const [languageFilter, setLanguageFilter] = useState("all")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [dateFrom, setDateFrom] = useState<Date>()
  const [dateTo, setDateTo] = useState<Date>()
  const [selectedAnalysis, setSelectedAnalysis] = useState<AnalysisRecord | null>(null)

  useEffect(() => {
    fetchHistory()
  }, [])

  useEffect(() => {
    filterAnalyses()
  }, [analyses, searchTerm, cropFilter, languageFilter, severityFilter, dateFrom, dateTo])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      // API call: GET /analysis/history?userId=
      const response = await fetch("/api/analysis/history", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setAnalyses(data.analyses || [])
      }
    } catch (error) {
      console.error("Failed to fetch history:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterAnalyses = () => {
    let filtered = analyses

    // Text search
    if (searchTerm) {
      filtered = filtered.filter(
        (analysis) =>
          analysis.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
          analysis.cropType.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (analysis.question && analysis.question.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }

    // Crop type filter
    if (cropFilter !== "all") {
      filtered = filtered.filter((analysis) => analysis.cropType === cropFilter)
    }

    // Language filter
    if (languageFilter !== "all") {
      filtered = filtered.filter((analysis) => analysis.language === languageFilter)
    }

    // Severity filter
    if (severityFilter !== "all") {
      filtered = filtered.filter((analysis) => analysis.severity === severityFilter)
    }

    // Date range filter
    if (dateFrom) {
      filtered = filtered.filter((analysis) => new Date(analysis.createdAt) >= dateFrom)
    }
    if (dateTo) {
      filtered = filtered.filter((analysis) => new Date(analysis.createdAt) <= dateTo)
    }

    setFilteredAnalyses(filtered)
  }

  const exportHistory = async () => {
    try {
      const response = await fetch("/api/analysis/export", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "my_analysis_history.csv"
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Failed to export history:", error)
    }
  }

  const getSeverityBadgeVariant = (severity: string) => {
    switch (severity) {
      case "high":
        return "destructive"
      case "medium":
        return "default"
      case "low":
        return "secondary"
      default:
        return "outline"
    }
  }

  const getUniqueValues = (field: keyof AnalysisRecord) => {
    return Array.from(new Set(analyses.map((analysis) => analysis[field] as string)))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
              <div className="flex items-center gap-2">
                <History className="h-6 w-6 text-primary" />
                <h1 className="text-2xl font-bold font-heading text-primary">Analysis History</h1>
              </div>
            </div>
            <Button onClick={exportHistory} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter & Search
            </CardTitle>
            <CardDescription>Filter your analysis history by various criteria</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {/* Search */}
              <div className="space-y-2">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search diagnosis, crop, question..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Crop Type Filter */}
              <div className="space-y-2">
                <Label>Crop Type</Label>
                <Select value={cropFilter} onValueChange={setCropFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All crops" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Crops</SelectItem>
                    {getUniqueValues("cropType").map((crop) => (
                      <SelectItem key={crop} value={crop}>
                        {crop}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Language Filter */}
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={languageFilter} onValueChange={setLanguageFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All languages" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Languages</SelectItem>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="hindi">Hindi</SelectItem>
                    <SelectItem value="marathi">Marathi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Severity Filter */}
              <div className="space-y-2">
                <Label>Severity</Label>
                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All severities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severities</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date From */}
              <div className="space-y-2">
                <Label>From Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !dateFrom && "text-muted-foreground")}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateFrom ? format(dateFrom, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Date To */}
              <div className="space-y-2">
                <Label>To Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !dateTo && "text-muted-foreground")}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateTo ? format(dateTo, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Clear Filters */}
              <div className="space-y-2 flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("")
                    setCropFilter("all")
                    setLanguageFilter("all")
                    setSeverityFilter("all")
                    setDateFrom(undefined)
                    setDateTo(undefined)
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {loading ? "Loading..." : `${filteredAnalyses.length} analysis records found`}
            </h2>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground">Loading your analysis history...</div>
            </div>
          ) : filteredAnalyses.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No analyses found</h3>
                <p className="text-muted-foreground mb-4">
                  {analyses.length === 0
                    ? "You haven't performed any crop analyses yet."
                    : "No analyses match your current filters."}
                </p>
                {analyses.length === 0 && (
                  <Button asChild>
                    <Link href="/dashboard">Start Your First Analysis</Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredAnalyses.map((analysis) => (
                <Card key={analysis._id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline">{analysis.cropType}</Badge>
                          <Badge variant={getSeverityBadgeVariant(analysis.severity)}>{analysis.severity}</Badge>
                          <span className="text-xs text-muted-foreground">{analysis.language}</span>
                        </div>
                        <h3 className="font-semibold text-foreground mb-2">
                          {analysis.diagnosis.length > 100
                            ? `${analysis.diagnosis.substring(0, 100)}...`
                            : analysis.diagnosis}
                        </h3>
                        {analysis.question && (
                          <p className="text-sm text-muted-foreground mb-2">
                            <strong>Question:</strong> {analysis.question}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">{new Date(analysis.createdAt).toLocaleString()}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedAnalysis(analysis)}
                        className="ml-4"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>

                    {selectedAnalysis?._id === analysis._id && (
                      <div className="border-t border-border pt-4 mt-4">
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold mb-2">Full Diagnosis:</h4>
                            <p className="text-foreground leading-relaxed">{analysis.diagnosis}</p>
                          </div>

                          {analysis.recommendations && analysis.recommendations.length > 0 && (
                            <div>
                              <h4 className="font-semibold mb-2">Recommendations:</h4>
                              <ul className="list-disc list-inside space-y-1 text-foreground">
                                {analysis.recommendations.map((rec, index) => (
                                  <li key={index}>{rec}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {analysis.imageUrl && (
                            <div>
                              <h4 className="font-semibold mb-2">Analyzed Image:</h4>
                              <img
                                src={analysis.imageUrl || "/placeholder.svg"}
                                alt="Analyzed crop"
                                className="max-w-sm rounded-lg border border-border"
                              />
                            </div>
                          )}

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedAnalysis(null)}
                            className="mt-4"
                          >
                            Hide Details
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

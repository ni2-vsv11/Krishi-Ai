"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Users, Search, Download, Eye, Edit, BarChart3, Calendar, Leaf, Settings, LogOut, Filter } from "lucide-react"

interface Farmer {
  _id: string
  name: string
  mobileNo: string
  email: string
  role: string
  createdAt: string
  lastActive?: string
  analysisCount?: number
  status: "active" | "inactive" | "suspended"
}

interface AnalysisRecord {
  _id: string
  farmerId: string
  farmerName: string
  cropType: string
  diagnosis: string
  severity: "low" | "medium" | "high"
  language: string
  createdAt: string
}

export default function AdminDashboard() {
  const [farmers, setFarmers] = useState<Farmer[]>([])
  const [filteredFarmers, setFilteredFarmers] = useState<Farmer[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null)
  const [farmerAnalysis, setFarmerAnalysis] = useState<AnalysisRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({
    totalFarmers: 0,
    activeFarmers: 0,
    totalAnalyses: 0,
    todayAnalyses: 0,
  })

  useEffect(() => {
    fetchFarmers()
    fetchStats()
  }, [])

  useEffect(() => {
    filterFarmers()
  }, [farmers, searchTerm, statusFilter])

  const fetchFarmers = async () => {
    setLoading(true)
    try {
      // API call: GET /admin/users
      const response = await fetch("/api/admin/users", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setFarmers(data.farmers || [])
      }
    } catch (error) {
      console.error("Failed to fetch farmers:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      // API call: GET /admin/stats
      const response = await fetch("/api/admin/stats", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    }
  }

  const fetchFarmerAnalysis = async (farmerId: string) => {
    try {
      // API call: GET /admin/users/:id/analysis
      const response = await fetch(`/api/admin/users/${farmerId}/analysis`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setFarmerAnalysis(data.analyses || [])
      }
    } catch (error) {
      console.error("Failed to fetch farmer analysis:", error)
    }
  }

  const filterFarmers = () => {
    let filtered = farmers

    if (searchTerm) {
      filtered = filtered.filter(
        (farmer) =>
          farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          farmer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          farmer.mobileNo.includes(searchTerm),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((farmer) => farmer.status === statusFilter)
    }

    setFilteredFarmers(filtered)
  }

  const updateFarmerStatus = async (farmerId: string, newStatus: string) => {
    try {
      // API call: PATCH /admin/users/:id
      const response = await fetch(`/api/admin/users/${farmerId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        fetchFarmers() // Refresh the list
      }
    } catch (error) {
      console.error("Failed to update farmer status:", error)
    }
  }

  const exportData = async (format: "csv" | "excel") => {
    try {
      // API call: GET /admin/export
      const response = await fetch(`/api/admin/export?format=${format}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `farmers_data.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Failed to export data:", error)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "inactive":
        return "secondary"
      case "suspended":
        return "destructive"
      default:
        return "outline"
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Leaf className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold font-heading text-primary">Krishi AI Admin</h1>
                <p className="text-sm text-muted-foreground">Administrative Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Farmers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalFarmers}</div>
              <p className="text-xs text-muted-foreground">Registered users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Farmers</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{stats.activeFarmers}</div>
              <p className="text-xs text-muted-foreground">Currently active</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Analyses</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAnalyses}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Analyses</CardTitle>
              <Calendar className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{stats.todayAnalyses}</div>
              <p className="text-xs text-muted-foreground">Last 24 hours</p>
            </CardContent>
          </Card>
        </div>

        {/* Farmers Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="font-heading">Farmers Management</CardTitle>
                <CardDescription>Manage farmer accounts and view their activity</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => exportData("csv")} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Button onClick={() => exportData("excel")} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export Excel
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <Label htmlFor="search">Search Farmers</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search by name, email, or mobile..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="sm:w-48">
                <Label htmlFor="status-filter">Filter by Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Farmers Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Analyses</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading farmers...
                      </TableCell>
                    </TableRow>
                  ) : filteredFarmers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        No farmers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredFarmers.map((farmer) => (
                      <TableRow key={farmer._id}>
                        <TableCell className="font-medium">{farmer.name}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{farmer.email}</div>
                            <div className="text-muted-foreground">{farmer.mobileNo}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(farmer.status)}>{farmer.status}</Badge>
                        </TableCell>
                        <TableCell>{farmer.analysisCount || 0}</TableCell>
                        <TableCell>{new Date(farmer.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedFarmer(farmer)
                                    fetchFarmerAnalysis(farmer._id)
                                  }}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Farmer Details: {selectedFarmer?.name}</DialogTitle>
                                  <DialogDescription>View farmer information and analysis history</DialogDescription>
                                </DialogHeader>
                                {selectedFarmer && (
                                  <div className="space-y-6">
                                    {/* Farmer Info */}
                                    <div className="grid md:grid-cols-2 gap-4">
                                      <div>
                                        <h4 className="font-semibold mb-2">Contact Information</h4>
                                        <div className="space-y-1 text-sm">
                                          <p>Email: {selectedFarmer.email}</p>
                                          <p>Mobile: {selectedFarmer.mobileNo}</p>
                                          <p>
                                            Status:{" "}
                                            <Badge variant={getStatusBadgeVariant(selectedFarmer.status)}>
                                              {selectedFarmer.status}
                                            </Badge>
                                          </p>
                                        </div>
                                      </div>
                                      <div>
                                        <h4 className="font-semibold mb-2">Account Details</h4>
                                        <div className="space-y-1 text-sm">
                                          <p>Joined: {new Date(selectedFarmer.createdAt).toLocaleDateString()}</p>
                                          <p>Total Analyses: {selectedFarmer.analysisCount || 0}</p>
                                          <p>
                                            Last Active:{" "}
                                            {selectedFarmer.lastActive
                                              ? new Date(selectedFarmer.lastActive).toLocaleDateString()
                                              : "Never"}
                                          </p>
                                        </div>
                                      </div>
                                    </div>

                                    <Separator />

                                    {/* Analysis History */}
                                    <div>
                                      <h4 className="font-semibold mb-4">Analysis History</h4>
                                      {farmerAnalysis.length === 0 ? (
                                        <p className="text-muted-foreground">No analyses found</p>
                                      ) : (
                                        <div className="space-y-3">
                                          {farmerAnalysis.map((analysis) => (
                                            <Card key={analysis._id}>
                                              <CardContent className="pt-4">
                                                <div className="flex items-start justify-between">
                                                  <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                      <Badge variant="outline">{analysis.cropType}</Badge>
                                                      <Badge variant={getSeverityBadgeVariant(analysis.severity)}>
                                                        {analysis.severity}
                                                      </Badge>
                                                      <span className="text-xs text-muted-foreground">
                                                        {analysis.language}
                                                      </span>
                                                    </div>
                                                    <p className="text-sm text-foreground mb-1">{analysis.diagnosis}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                      {new Date(analysis.createdAt).toLocaleString()}
                                                    </p>
                                                  </div>
                                                </div>
                                              </CardContent>
                                            </Card>
                                          ))}
                                        </div>
                                      )}
                                    </div>

                                    {/* Status Management */}
                                    <div>
                                      <h4 className="font-semibold mb-2">Account Management</h4>
                                      <div className="flex gap-2">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => updateFarmerStatus(selectedFarmer._id, "active")}
                                          disabled={selectedFarmer.status === "active"}
                                        >
                                          Activate
                                        </Button>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => updateFarmerStatus(selectedFarmer._id, "suspended")}
                                          disabled={selectedFarmer.status === "suspended"}
                                        >
                                          Suspend
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>

                            <Select
                              value={farmer.status}
                              onValueChange={(value) => updateFarmerStatus(farmer._id, value)}
                            >
                              <SelectTrigger className="w-24 h-8">
                                <Edit className="h-3 w-3" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                                <SelectItem value="suspended">Suspended</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

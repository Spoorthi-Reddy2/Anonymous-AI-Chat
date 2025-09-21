"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { HealthStatus } from "@/components/health-status"
import { AnalyticsChart } from "@/components/analytics-chart"
import { Activity, Users, MessageSquare, FileText, Heart } from "lucide-react"

interface Metrics {
  timestamp: string
  system: {
    uptime: number
    memory: {
      rss: number
      heapUsed: number
      heapTotal: number
    }
  }
  database: {
    totalMessages: number
    activeRooms: number
    messagesLast24h: number
  }
  cache: {
    totalKeys: number
  }
}

interface Analytics {
  overview: {
    totalMessages: number
    messagesLast24h: number
    messagesLast7d: number
    messagesLast30d: number
    growthRate24h: number
    growthRate7d: number
    activeRooms: number
    totalFileUploads: number
    totalReactions: number
  }
  charts: {
    messagesByHour: Array<{ time: string; messages: number }>
    messagesByDay: Array<{ date: string; messages: number }>
    topRooms: Array<{ roomId: string; messageCount: number; userCount: number }>
    aiUsage: Array<{ provider: string; count: number }>
    fileTypes: Array<{ type: string; count: number; totalSize: number }>
    topReactions: Array<{ emoji: string; count: number }>
  }
}

export default function AdminPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [metricsRes, analyticsRes] = await Promise.all([fetch("/api/metrics"), fetch("/api/analytics")])

        const metricsData = await metricsRes.json()
        const analyticsData = await analyticsRes.json()

        setMetrics(metricsData)
        setAnalytics(analyticsData)
      } catch (error) {
        console.error("Failed to fetch data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 300000) // Update every 5 minutes
    return () => clearInterval(interval)
  }, [])

  const formatBytes = (bytes: number) => {
    const mb = bytes / (1024 * 1024)
    return `${mb.toFixed(1)} MB`
  }

  const formatGrowth = (rate: number) => {
    return rate > 0 ? `+${rate}%` : `${rate}%`
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading analytics...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Activity className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
      </div>

      <HealthStatus />

      {analytics && (
        <>
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold">{analytics.overview.totalMessages.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Total Messages</div>
                  <div className="text-xs text-green-600">{formatGrowth(analytics.overview.growthRate24h)} (24h)</div>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">{analytics.overview.activeRooms}</div>
                  <div className="text-sm text-muted-foreground">Active Rooms</div>
                  <div className="text-xs text-muted-foreground">Last 7 days</div>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-orange-500" />
                <div>
                  <div className="text-2xl font-bold">{analytics.overview.totalFileUploads}</div>
                  <div className="text-sm text-muted-foreground">File Uploads</div>
                  <div className="text-xs text-muted-foreground">Last 7 days</div>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500" />
                <div>
                  <div className="text-2xl font-bold">{analytics.overview.totalReactions}</div>
                  <div className="text-sm text-muted-foreground">Total Reactions</div>
                  <div className="text-xs text-muted-foreground">All time</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Activity Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalyticsChart
              title="Messages by Hour (Last 24h)"
              data={analytics.charts.messagesByHour}
              type="line"
              dataKey="messages"
              xAxisKey="time"
              color="#3b82f6"
            />

            <AnalyticsChart
              title="Messages by Day (Last 30d)"
              data={analytics.charts.messagesByDay}
              type="bar"
              dataKey="messages"
              xAxisKey="date"
              color="#10b981"
            />
          </div>

          {/* Room and AI Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-4">
              <h3 className="font-semibold mb-4">Top Rooms (Last 7 days)</h3>
              <div className="space-y-3">
                {analytics.charts.topRooms.slice(0, 5).map((room, index) => (
                  <div key={room.roomId} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                        {index + 1}
                      </div>
                      <span className="font-medium">#{room.roomId.replace(/-/g, " ")}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{room.messageCount} messages</div>
                      <div className="text-xs text-muted-foreground">{room.userCount} users</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <AnalyticsChart
              title="AI Usage by Provider"
              data={analytics.charts.aiUsage}
              type="pie"
              dataKey="count"
              xAxisKey="provider"
            />
          </div>

          {/* File and Reaction Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalyticsChart
              title="File Types Uploaded"
              data={analytics.charts.fileTypes}
              type="bar"
              dataKey="count"
              xAxisKey="type"
              color="#f59e0b"
            />

            <Card className="p-4">
              <h3 className="font-semibold mb-4">Popular Reactions</h3>
              <div className="space-y-2">
                {analytics.charts.topReactions.slice(0, 8).map((reaction, index) => (
                  <div key={reaction.emoji} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{reaction.emoji}</span>
                      <span className="text-sm text-muted-foreground">#{index + 1}</span>
                    </div>
                    <span className="font-medium">{reaction.count}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {/* System Metrics */}
      {metrics && (
        <Card className="p-4">
          <h3 className="font-semibold mb-4">System Resources</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-muted-foreground">Memory Usage</div>
              <div className="text-lg font-medium">
                {formatBytes(metrics.system.memory.heapUsed)} / {formatBytes(metrics.system.memory.heapTotal)}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">RSS Memory</div>
              <div className="text-lg font-medium">{formatBytes(metrics.system.memory.rss)}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Cache Keys</div>
              <div className="text-lg font-medium">{metrics.cache.totalKeys}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Uptime</div>
              <div className="text-lg font-medium">
                {Math.floor(metrics.system.uptime / 3600)}h {Math.floor((metrics.system.uptime % 3600) / 60)}m
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

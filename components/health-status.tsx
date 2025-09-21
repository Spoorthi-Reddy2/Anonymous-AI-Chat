"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RefreshCw, Database, Zap, Radio } from "lucide-react"

interface HealthData {
  status: string
  timestamp: string
  services: {
    database: { status: string; responseTime: number; error?: string }
    redis: { status: string; responseTime: number; error?: string }
    ably: { status: string; responseTime: number; error?: string }
  }
  uptime: number
  totalResponseTime: number
}

export function HealthStatus() {
  const [health, setHealth] = useState<HealthData | null>(null)
  const [loading, setLoading] = useState(false)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const fetchHealth = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/health")
      const data = await response.json()
      setHealth(data)
      setLastChecked(new Date())
    } catch (error) {
      console.error("Failed to fetch health:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHealth()
    const interval = setInterval(fetchHealth, 30000) // Check every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "bg-green-500"
      case "degraded":
        return "bg-yellow-500"
      case "unhealthy":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "healthy":
        return "default"
      case "degraded":
        return "secondary"
      case "unhealthy":
        return "destructive"
      default:
        return "outline"
    }
  }

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }

  if (!health) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">System Health</h3>
          <Button onClick={fetchHealth} disabled={loading} size="sm" variant="outline">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">Loading...</div>
      </Card>
    )
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">System Health</h3>
          <Badge variant={getStatusVariant(health.status)}>
            <div className={`w-2 h-2 rounded-full mr-1 ${getStatusColor(health.status)}`} />
            {health.status}
          </Badge>
        </div>
        <Button onClick={fetchHealth} disabled={loading} size="sm" variant="outline">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-muted-foreground" />
          <div className="text-sm">
            <div className="font-medium">Database</div>
            <div className="text-muted-foreground">
              {health.services.database.status} ({health.services.database.responseTime}ms)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-muted-foreground" />
          <div className="text-sm">
            <div className="font-medium">Redis</div>
            <div className="text-muted-foreground">
              {health.services.redis.status} ({health.services.redis.responseTime}ms)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-muted-foreground" />
          <div className="text-sm">
            <div className="font-medium">Realtime</div>
            <div className="text-muted-foreground">
              {health.services.ably.status} ({health.services.ably.responseTime}ms)
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>Uptime: {formatUptime(health.uptime)}</span>
          <span>Response: {health.totalResponseTime}ms</span>
        </div>
        {lastChecked && <span>Last checked: {lastChecked.toLocaleTimeString()}</span>}
      </div>
    </Card>
  )
}

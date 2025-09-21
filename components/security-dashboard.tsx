"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Shield, AlertTriangle, User, Ban } from "lucide-react"

interface SecurityLog {
  _id: string
  type: string
  userId: string
  ip?: string
  details: Record<string, any>
  timestamp: string
  severity: "low" | "medium" | "high" | "critical"
}

export function SecurityDashboard() {
  const [logs, setLogs] = useState<SecurityLog[]>([])
  const [selectedUserId, setSelectedUserId] = useState("")
  const [selectedRole, setSelectedRole] = useState("")
  const [banReason, setBanReason] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchSecurityLogs()
  }, [])

  const fetchSecurityLogs = async () => {
    try {
      const response = await fetch("/api/admin/security?action=logs")
      const data = await response.json()
      setLogs(data.logs || [])
    } catch (error) {
      console.error("Failed to fetch security logs:", error)
    }
  }

  const handleAssignRole = async () => {
    if (!selectedUserId || !selectedRole) return

    setLoading(true)
    try {
      const response = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assign_role",
          userId: "admin", // In real app, get from auth
          targetUserId: selectedUserId,
          role: selectedRole,
        }),
      })

      if (response.ok) {
        alert("Role assigned successfully")
        setSelectedUserId("")
        setSelectedRole("")
      }
    } catch (error) {
      console.error("Failed to assign role:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBanUser = async () => {
    if (!selectedUserId || !banReason) return

    setLoading(true)
    try {
      const response = await fetch("/api/admin/security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ban_user",
          userId: "admin", // In real app, get from auth
          targetUserId: selectedUserId,
          reason: banReason,
          duration: 86400, // 24 hours
        }),
      })

      if (response.ok) {
        alert("User banned successfully")
        setSelectedUserId("")
        setBanReason("")
      }
    } catch (error) {
      console.error("Failed to ban user:", error)
    } finally {
      setLoading(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-500"
      case "high":
        return "bg-orange-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-blue-500"
      default:
        return "bg-gray-500"
    }
  }

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Shield className="h-6 w-6" />
        <h2 className="text-2xl font-bold">Security Dashboard</h2>
      </div>

      {/* Admin Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <User className="h-4 w-4" />
            Role Management
          </h3>
          <div className="space-y-3">
            <Input placeholder="User ID" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} />
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="moderator">Moderator</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleAssignRole} disabled={loading || !selectedUserId || !selectedRole}>
              Assign Role
            </Button>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Ban className="h-4 w-4" />
            User Moderation
          </h3>
          <div className="space-y-3">
            <Input
              placeholder="User ID to ban"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            />
            <Input placeholder="Ban reason" value={banReason} onChange={(e) => setBanReason(e.target.value)} />
            <Button onClick={handleBanUser} disabled={loading || !selectedUserId || !banReason} variant="destructive">
              Ban User (24h)
            </Button>
          </div>
        </Card>
      </div>

      {/* Security Logs */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          Recent Security Events
        </h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {logs.map((log) => (
            <div key={log._id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Badge className={`${getSeverityColor(log.severity)} text-white`}>{log.severity}</Badge>
                <div>
                  <div className="font-medium">{log.type.replace("_", " ")}</div>
                  <div className="text-sm text-muted-foreground">
                    User: {log.userId} | {formatTimestamp(log.timestamp)}
                  </div>
                  {log.details.reason && (
                    <div className="text-xs text-muted-foreground">Reason: {log.details.reason}</div>
                  )}
                </div>
              </div>
              {log.ip && <div className="text-xs text-muted-foreground">IP: {log.ip}</div>}
            </div>
          ))}
          {logs.length === 0 && <div className="text-center py-8 text-muted-foreground">No security events found</div>}
        </div>
      </Card>
    </div>
  )
}

import { connectDB } from "@/lib/db"
import { redis } from "@/lib/redis"

export interface SecurityEvent {
  type: "login" | "message_sent" | "file_upload" | "admin_action" | "rate_limit_exceeded" | "suspicious_activity"
  userId: string
  ip?: string
  userAgent?: string
  details: Record<string, any>
  timestamp: string
  severity: "low" | "medium" | "high" | "critical"
}

export interface UserRole {
  userId: string
  role: "user" | "moderator" | "admin"
  permissions: string[]
  assignedBy: string
  assignedAt: string
}

export class SecurityManager {
  static async logSecurityEvent(event: SecurityEvent) {
    try {
      const db = await connectDB()
      await db.collection("security_logs").insertOne({
        ...event,
        _id: undefined,
      })

      // Store in Redis for quick access to recent events
      const key = `security:recent:${event.userId}`
      await redis.lpush(key, JSON.stringify(event))
      await redis.ltrim(key, 0, 99) // Keep last 100 events
      await redis.expire(key, 86400) // 24 hours
    } catch (error) {
      console.error("Failed to log security event:", error)
    }
  }

  static async getUserRole(userId: string): Promise<UserRole | null> {
    try {
      const db = await connectDB()
      return await db.collection("user_roles").findOne({ userId })
    } catch (error) {
      console.error("Failed to get user role:", error)
      return null
    }
  }

  static async assignRole(userId: string, role: UserRole["role"], assignedBy: string): Promise<boolean> {
    try {
      const db = await connectDB()
      const permissions = this.getRolePermissions(role)

      await db.collection("user_roles").replaceOne(
        { userId },
        {
          userId,
          role,
          permissions,
          assignedBy,
          assignedAt: new Date().toISOString(),
        },
        { upsert: true },
      )

      await this.logSecurityEvent({
        type: "admin_action",
        userId: assignedBy,
        details: { action: "role_assigned", targetUserId: userId, role },
        timestamp: new Date().toISOString(),
        severity: "medium",
      })

      return true
    } catch (error) {
      console.error("Failed to assign role:", error)
      return false
    }
  }

  static getRolePermissions(role: UserRole["role"]): string[] {
    switch (role) {
      case "admin":
        return [
          "manage_users",
          "manage_rooms",
          "view_analytics",
          "moderate_content",
          "manage_security",
          "delete_messages",
          "ban_users",
        ]
      case "moderator":
        return ["moderate_content", "delete_messages", "timeout_users"]
      case "user":
      default:
        return ["send_messages", "upload_files", "react_to_messages"]
    }
  }

  static async hasPermission(userId: string, permission: string): Promise<boolean> {
    const userRole = await this.getUserRole(userId)
    return userRole?.permissions.includes(permission) || false
  }

  static async detectSuspiciousActivity(userId: string, ip?: string): Promise<boolean> {
    try {
      const key = `security:recent:${userId}`
      const recentEvents = await redis.lrange(key, 0, 20)

      const events = recentEvents.map((e) => JSON.parse(e))
      const last5Minutes = new Date(Date.now() - 5 * 60 * 1000).toISOString()

      const recentActivity = events.filter((e) => e.timestamp > last5Minutes)

      // Check for rapid message sending
      const messageEvents = recentActivity.filter((e) => e.type === "message_sent")
      if (messageEvents.length > 20) {
        await this.logSecurityEvent({
          type: "suspicious_activity",
          userId,
          ip,
          details: { reason: "rapid_messaging", count: messageEvents.length },
          timestamp: new Date().toISOString(),
          severity: "high",
        })
        return true
      }

      // Check for multiple file uploads
      const fileEvents = recentActivity.filter((e) => e.type === "file_upload")
      if (fileEvents.length > 10) {
        await this.logSecurityEvent({
          type: "suspicious_activity",
          userId,
          ip,
          details: { reason: "rapid_file_uploads", count: fileEvents.length },
          timestamp: new Date().toISOString(),
          severity: "high",
        })
        return true
      }

      return false
    } catch (error) {
      console.error("Failed to detect suspicious activity:", error)
      return false
    }
  }

  static async isUserBanned(userId: string): Promise<boolean> {
    try {
      const key = `banned:${userId}`
      const banned = await redis.get(key)
      return banned === "true"
    } catch (error) {
      console.error("Failed to check ban status:", error)
      return false
    }
  }

  static async banUser(userId: string, bannedBy: string, reason: string, duration?: number): Promise<boolean> {
    try {
      const key = `banned:${userId}`
      if (duration) {
        await redis.setex(key, duration, "true")
      } else {
        await redis.set(key, "true")
      }

      await this.logSecurityEvent({
        type: "admin_action",
        userId: bannedBy,
        details: { action: "user_banned", targetUserId: userId, reason, duration },
        timestamp: new Date().toISOString(),
        severity: "high",
      })

      return true
    } catch (error) {
      console.error("Failed to ban user:", error)
      return false
    }
  }
}

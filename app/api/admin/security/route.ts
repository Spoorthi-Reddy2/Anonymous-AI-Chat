import { NextResponse } from "next/server"
import { SecurityManager } from "@/lib/security"
import { connectDB } from "@/lib/db"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action")
  const userId = searchParams.get("userId")

  try {
    switch (action) {
      case "logs":
        const db = await connectDB()
        const logs = await db.collection("security_logs").find({}).sort({ timestamp: -1 }).limit(100).toArray()
        return NextResponse.json({ logs })

      case "user_role":
        if (!userId) {
          return NextResponse.json({ error: "User ID required" }, { status: 400 })
        }
        const role = await SecurityManager.getUserRole(userId)
        return NextResponse.json({ role })

      case "banned_users":
        // This would require scanning Redis keys, simplified for demo
        return NextResponse.json({ bannedUsers: [] })

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Security API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, userId, targetUserId, role, reason, duration } = body

    // In a real app, you'd verify the requesting user has admin permissions
    const adminUserId = userId // Simplified for demo

    switch (action) {
      case "assign_role":
        const success = await SecurityManager.assignRole(targetUserId, role, adminUserId)
        return NextResponse.json({ success })

      case "ban_user":
        const banned = await SecurityManager.banUser(targetUserId, adminUserId, reason, duration)
        return NextResponse.json({ success: banned })

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Security action error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"

export async function GET() {
  try {
    const db = await connectDB()

    // Get current date ranges
    const now = new Date()
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Message analytics
    const [
      totalMessages,
      messagesLast24h,
      messagesLast7d,
      messagesLast30d,
      messagesByHour,
      messagesByDay,
      topRooms,
      aiUsage,
      fileUploads,
      reactionStats,
    ] = await Promise.all([
      // Total messages
      db
        .collection("messages")
        .countDocuments(),

      // Messages in time periods
      db
        .collection("messages")
        .countDocuments({ createdAt: { $gte: last24h.toISOString() } }),
      db.collection("messages").countDocuments({ createdAt: { $gte: last7d.toISOString() } }),
      db.collection("messages").countDocuments({ createdAt: { $gte: last30d.toISOString() } }),

      // Messages by hour (last 24h)
      db
        .collection("messages")
        .aggregate([
          { $match: { createdAt: { $gte: last24h.toISOString() } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d %H:00", date: { $dateFromString: { dateString: "$createdAt" } } },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ])
        .toArray(),

      // Messages by day (last 30 days)
      db
        .collection("messages")
        .aggregate([
          { $match: { createdAt: { $gte: last30d.toISOString() } } },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: { $dateFromString: { dateString: "$createdAt" } } } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ])
        .toArray(),

      // Top rooms by message count
      db
        .collection("messages")
        .aggregate([
          { $match: { createdAt: { $gte: last7d.toISOString() } } },
          { $group: { _id: "$roomId", messageCount: { $sum: 1 }, uniqueUsers: { $addToSet: "$user.id" } } },
          { $addFields: { userCount: { $size: "$uniqueUsers" } } },
          { $sort: { messageCount: -1 } },
          { $limit: 10 },
        ])
        .toArray(),

      // AI usage statistics
      db
        .collection("messages")
        .aggregate([
          { $match: { "user.id": "ai", createdAt: { $gte: last7d.toISOString() } } },
          { $group: { _id: "$meta.provider", count: { $sum: 1 } } },
        ])
        .toArray(),

      // File upload statistics
      db
        .collection("messages")
        .aggregate([
          { $match: { "meta.fileUrl": { $exists: true }, createdAt: { $gte: last7d.toISOString() } } },
          { $group: { _id: "$meta.fileType", count: { $sum: 1 }, totalSize: { $sum: "$meta.fileSize" } } },
        ])
        .toArray(),

      // Reaction statistics
      db
        .collection("reactions")
        .aggregate([{ $group: { _id: "$emoji", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }])
        .toArray(),
    ])

    // Calculate growth rates
    const growthRate24h =
      messagesLast24h > 0 ? ((messagesLast24h / Math.max(messagesLast7d - messagesLast24h, 1)) * 100).toFixed(1) : "0"
    const growthRate7d =
      messagesLast7d > 0 ? ((messagesLast7d / Math.max(messagesLast30d - messagesLast7d, 1)) * 100).toFixed(1) : "0"

    return NextResponse.json({
      overview: {
        totalMessages,
        messagesLast24h,
        messagesLast7d,
        messagesLast30d,
        growthRate24h: Number.parseFloat(growthRate24h),
        growthRate7d: Number.parseFloat(growthRate7d),
        activeRooms: topRooms.length,
        totalFileUploads: fileUploads.reduce((sum, f) => sum + f.count, 0),
        totalReactions: reactionStats.reduce((sum, r) => sum + r.count, 0),
      },
      charts: {
        messagesByHour: messagesByHour.map((item) => ({
          time: item._id,
          messages: item.count,
        })),
        messagesByDay: messagesByDay.map((item) => ({
          date: item._id,
          messages: item.count,
        })),
        topRooms: topRooms.map((room) => ({
          roomId: room._id,
          messageCount: room.messageCount,
          userCount: room.userCount,
        })),
        aiUsage: aiUsage.map((ai) => ({
          provider: ai._id || "unknown",
          count: ai.count,
        })),
        fileTypes: fileUploads.map((file) => ({
          type: file._id,
          count: file.count,
          totalSize: file.totalSize,
        })),
        topReactions: reactionStats.map((reaction) => ({
          emoji: reaction._id,
          count: reaction.count,
        })),
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Analytics error:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}

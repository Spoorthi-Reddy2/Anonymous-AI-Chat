import { NextResponse } from "next/server"
import clientPromise from "@/lib/db"
import { redis } from "@/lib/redis"

export async function GET() {
  try {
    const metrics = {
      timestamp: new Date().toISOString(),
      system: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage(),
      },
      database: {
        totalMessages: 0,
        activeRooms: 0,
        messagesLast24h: 0,
      },
      cache: {
        hitRate: 0,
        totalKeys: 0,
      },
    }

    // Get database metrics
    const client = await clientPromise
    const db = client.db("anon_chat")
    const messagesCol = db.collection("messages")

    // Total messages
    metrics.database.totalMessages = await messagesCol.countDocuments()

    // Active rooms (rooms with messages in last 24h)
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const activeRoomsResult = await messagesCol.distinct("roomId", {
      createdAt: { $gte: yesterday },
    })
    metrics.database.activeRooms = activeRoomsResult.length

    // Messages in last 24h
    metrics.database.messagesLast24h = await messagesCol.countDocuments({
      createdAt: { $gte: yesterday },
    })

    // Redis metrics (basic)
    try {
      const redisInfo = await redis.info()
      const keyspaceMatch = redisInfo.match(/db0:keys=(\d+)/)
      if (keyspaceMatch) {
        metrics.cache.totalKeys = Number.parseInt(keyspaceMatch[1])
      }
    } catch (error) {
      console.warn("Could not fetch Redis metrics:", error)
    }

    return NextResponse.json(metrics)
  } catch (error) {
    console.error("Error fetching metrics:", error)
    return NextResponse.json({ error: "Failed to fetch metrics" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import clientPromise from "@/lib/db"
import { redis } from "@/lib/redis"

export async function GET() {
  const startTime = Date.now()
  const health = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    services: {
      database: { status: "unknown", responseTime: 0 },
      redis: { status: "unknown", responseTime: 0 },
      ably: { status: "unknown", responseTime: 0 },
    },
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  }

  // Test MongoDB connection
  try {
    const dbStart = Date.now()
    const client = await clientPromise
    await client.db("anon_chat").admin().ping()
    health.services.database = {
      status: "healthy",
      responseTime: Date.now() - dbStart,
    }
  } catch (error) {
    health.services.database = {
      status: "unhealthy",
      responseTime: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    }
    health.status = "degraded"
  }

  // Test Redis connection
  try {
    const redisStart = Date.now()
    await redis.ping()
    health.services.redis = {
      status: "healthy",
      responseTime: Date.now() - redisStart,
    }
  } catch (error) {
    health.services.redis = {
      status: "unhealthy",
      responseTime: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    }
    health.status = "degraded"
  }

  // Test Ably connection (basic check)
  try {
    const ablyStart = Date.now()
    if (process.env.ABLY_API_KEY) {
      health.services.ably = {
        status: "healthy",
        responseTime: Date.now() - ablyStart,
      }
    } else {
      throw new Error("ABLY_API_KEY not configured")
    }
  } catch (error) {
    health.services.ably = {
      status: "unhealthy",
      responseTime: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    }
    health.status = "degraded"
  }

  const totalResponseTime = Date.now() - startTime
  const statusCode = health.status === "healthy" ? 200 : 503

  return NextResponse.json({ ...health, totalResponseTime }, { status: statusCode })
}

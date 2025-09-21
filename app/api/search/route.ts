import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")
    const roomId = searchParams.get("roomId")
    const userId = searchParams.get("userId")
    const dateFrom = searchParams.get("dateFrom")
    const dateTo = searchParams.get("dateTo")
    const pinnedOnly = searchParams.get("pinnedOnly") === "true"
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const page = Number.parseInt(searchParams.get("page") || "1")

    if (!query) {
      return NextResponse.json({ error: "Search query required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    // Build search filter
    const searchFilter: any = {
      $text: { $search: query },
    }

    // Add additional filters
    if (roomId) searchFilter.roomId = roomId
    if (userId) searchFilter["user.id"] = userId
    if (pinnedOnly) searchFilter.pinned = true

    if (dateFrom || dateTo) {
      searchFilter.createdAt = {}
      if (dateFrom) searchFilter.createdAt.$gte = new Date(dateFrom)
      if (dateTo) searchFilter.createdAt.$lte = new Date(dateTo)
    }

    const skip = (page - 1) * limit

    // Execute search with text score
    const messages = await col
      .find(searchFilter, { score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" }, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray()

    // Get total count for pagination
    const total = await col.countDocuments(searchFilter)

    return NextResponse.json({
      messages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error searching messages:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

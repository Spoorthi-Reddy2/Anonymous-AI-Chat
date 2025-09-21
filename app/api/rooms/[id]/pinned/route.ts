import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: roomId } = await params

    if (!roomId) {
      return NextResponse.json({ error: "roomId required" }, { status: 400 })
    }

    // TEMPORARILY DISABLED: MongoDB query
    console.log("📋 GET /api/rooms/[id]/pinned - MongoDB disabled for local testing");
    return NextResponse.json([]); // Return empty array for now

    /*
    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("pinned_messages")

    const pinnedMessages = await col.find({ roomId }).toArray()

    return NextResponse.json(pinnedMessages)
    */
  } catch (error) {
    console.error("Error fetching pinned messages:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

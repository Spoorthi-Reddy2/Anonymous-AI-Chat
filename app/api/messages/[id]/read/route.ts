import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await request.json()
    const messageId = params.id

    if (!messageId || !userId) {
      return NextResponse.json({ error: "messageId and userId required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    // Add user to seenBy array if not already present
    const result = await col.updateOne(
      { _id: new ObjectId(messageId) },
      { 
        $addToSet: { seenBy: userId },
        $set: { status: "seen" }
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error marking message as read:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

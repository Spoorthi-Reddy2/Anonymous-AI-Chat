import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { emoji, userId } = await request.json()
    const messageId = params.id

    if (!emoji || !userId || !messageId) {
      return NextResponse.json({ error: "emoji, userId, and messageId required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    // Toggle reaction - if user already reacted with this emoji, remove it; otherwise add it
    const message = await col.findOne({ _id: new ObjectId(messageId) })
    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    const reactions = message.reactions || {}
    const emojiReactions = reactions[emoji] || []

    const userIndex = emojiReactions.indexOf(userId)
    if (userIndex > -1) {
      // Remove reaction
      emojiReactions.splice(userIndex, 1)
      if (emojiReactions.length === 0) {
        delete reactions[emoji]
      } else {
        reactions[emoji] = emojiReactions
      }
    } else {
      // Add reaction
      reactions[emoji] = [...emojiReactions, userId]
    }

    await col.updateOne({ _id: new ObjectId(messageId) }, { $set: { reactions } })

    return NextResponse.json({ success: true, reactions })
  } catch (error) {
    console.error("Error updating reaction:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { targetRoomId, user } = await request.json()
    const messageId = params.id

    if (!targetRoomId || !user || !messageId) {
      return NextResponse.json({ error: "targetRoomId, user, and messageId required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    // Get original message
    const originalMessage = await col.findOne({ _id: new ObjectId(messageId) })
    if (!originalMessage) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    // Create forwarded message
    const forwardedMessage = {
      roomId: targetRoomId,
      text: originalMessage.text,
      user: {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
        color: user.color,
      },
      meta: {
        ...originalMessage.meta,
        isForwarded: true,
        originalSender: originalMessage.user.name,
        originalMessageId: messageId,
      },
      createdAt: new Date(),
      status: "sent" as const,
      seenBy: [] as string[],
      isForwarded: true,
      originalSender: originalMessage.user.name,
    }

    // Insert forwarded message
    const result = await col.insertOne(forwardedMessage)

    return NextResponse.json({ 
      success: true, 
      message: { ...forwardedMessage, _id: result.insertedId.toString() }
    })
  } catch (error) {
    console.error("Error forwarding message:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

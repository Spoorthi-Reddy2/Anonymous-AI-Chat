import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { text, user, roomId } = await request.json()
    const parentMessageId = params.id

    if (!text || !user || !roomId || !parentMessageId) {
      return NextResponse.json({ error: "text, user, roomId, and parentMessageId required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    // Verify parent message exists
    const parentMessage = await col.findOne({ _id: new ObjectId(parentMessageId) })
    if (!parentMessage) {
      return NextResponse.json({ error: "Parent message not found" }, { status: 404 })
    }

    // Create reply message
    const replyMessage = {
      roomId,
      text,
      user,
      meta: {},
      createdAt: new Date(),
      status: "sent" as const,
      seenBy: [] as string[],
      threadParentId: parentMessageId,
    }

    // Insert reply
    const result = await col.insertOne(replyMessage)

    // Update parent message reply count
    await col.updateOne(
      { _id: new ObjectId(parentMessageId) },
      { $inc: { replyCount: 1 } }
    )

    return NextResponse.json({ 
      success: true, 
      message: { ...replyMessage, _id: result.insertedId.toString() }
    })
  } catch (error) {
    console.error("Error creating reply:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

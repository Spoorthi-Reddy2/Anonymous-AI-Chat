import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { roomId, userId } = await request.json()
    const messageId = params.id

    if (!messageId || !roomId || !userId) {
      return NextResponse.json({ error: "messageId, roomId, and userId required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const messagesCol = db.collection("messages")
    const pinnedCol = db.collection("pinned_messages")

    // Check if message exists
    const message = await messagesCol.findOne({ _id: new ObjectId(messageId) })
    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    // Check if already pinned
    const existingPin = await pinnedCol.findOne({ messageId: new ObjectId(messageId), roomId })
    if (existingPin) {
      return NextResponse.json({ error: "Message already pinned" }, { status: 400 })
    }

    // Pin the message
    await pinnedCol.insertOne({
      messageId: new ObjectId(messageId),
      roomId,
      pinnedBy: userId,
      pinnedAt: new Date(),
      message: message,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error pinning message:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(request.url)
    const roomId = searchParams.get("roomId")
    const messageId = params.id

    if (!messageId || !roomId) {
      return NextResponse.json({ error: "messageId and roomId required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const pinnedCol = db.collection("pinned_messages")

    await pinnedCol.deleteOne({ messageId: new ObjectId(messageId), roomId })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error unpinning message:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const messageId = params.id

    if (!ObjectId.isValid(messageId)) {
      return NextResponse.json({ error: "Invalid message ID" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    const replies = await col.find({ parentId: messageId }).sort({ createdAt: 1 }).toArray()

    return NextResponse.json(replies)
  } catch (error) {
    console.error("Error fetching replies:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const messageId = params.id
    const { roomId, user, text, meta } = await request.json()

    if (!ObjectId.isValid(messageId)) {
      return NextResponse.json({ error: "Invalid message ID" }, { status: 400 })
    }

    if (!roomId || !text) {
      return NextResponse.json({ error: "roomId and text required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    // Verify parent message exists
    const parentMessage = await col.findOne({ _id: new ObjectId(messageId) })
    if (!parentMessage) {
      return NextResponse.json({ error: "Parent message not found" }, { status: 404 })
    }

    const reply = {
      roomId,
      text,
      user: user || {
        id: `anon-${Math.floor(Math.random() * 9000) + 1000}`,
        name: "Anonymous",
      },
      parentId: messageId,
      meta: meta || {},
      createdAt: new Date(),
    }

    await col.insertOne(reply)

    // Update parent message reply count
    await col.updateOne({ _id: new ObjectId(messageId) }, { $inc: { replyCount: 1 } })

    return NextResponse.json(reply, { status: 201 })
  } catch (error) {
    console.error("Error creating reply:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

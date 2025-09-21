import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status } = await request.json()
    const messageId = params.id

    if (!messageId || !status) {
      return NextResponse.json({ error: "messageId and status required" }, { status: 400 })
    }

    if (!["sent", "delivered", "seen"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    const result = await col.updateOne(
      { _id: new ObjectId(messageId) },
      { $set: { status } }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, status })
  } catch (error) {
    console.error("Error updating message status:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { text, userId } = await request.json()
    const messageId = params.id

    if (!text || !userId || !messageId) {
      return NextResponse.json({ error: "text, userId, and messageId required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("anon_chat")
    const col = db.collection("messages")

    // Get the current message
    const currentMessage = await col.findOne({ _id: new ObjectId(messageId) })
    if (!currentMessage) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    // Check if user can edit this message
    if (currentMessage.user.id !== userId) {
      return NextResponse.json({ error: "Unauthorized to edit this message" }, { status: 403 })
    }

    // Create edit history entry
    const editEntry = {
      text: currentMessage.text,
      editedAt: new Date(),
      editedBy: userId,
    }

    // Update message with new text and edit history
    const result = await col.updateOne(
      { _id: new ObjectId(messageId) },
      {
        $set: {
          text,
          lastEditedAt: new Date(),
          lastEditedBy: userId,
        },
        $push: {
          editHistory: editEntry,
        },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    return NextResponse.json({ 
      success: true, 
      message: {
        ...currentMessage,
        text,
        lastEditedAt: new Date(),
        lastEditedBy: userId,
        editHistory: [...(currentMessage.editHistory || []), editEntry],
      }
    })
  } catch (error) {
    console.error("Error editing message:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

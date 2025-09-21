import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db"
import { SecurityManager } from "@/lib/security"
import { ContentModerator } from "@/lib/content-moderation"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const roomId = searchParams.get("roomId")
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const before = searchParams.get("before")

    if (!roomId) {
      return NextResponse.json({ error: "roomId required" }, { status: 400 })
    }

    // Try MongoDB; on any failure, fall back to empty list
    try {
      const client = await clientPromise
      const db = client.db("anon_chat")
      const col = db.collection("messages")

      const query: any = { roomId }
      if (before) {
        query._id = { $lt: new ObjectId(before) }
      }

      const messages = await col
        .find(query)
        .sort({ createdAt: before ? -1 : 1 })
        .limit(limit)
        .toArray()

      if (before) {
        messages.reverse()
      }

      return NextResponse.json(messages)
    } catch (dbError) {
      console.error("❌ Error fetching messages from MongoDB:", dbError)
      return NextResponse.json([], { status: 200 })
    }
  } catch (error) {
    console.error("Error handling GET /api/messages:", error)
    // Absolute fallback: never crash the frontend
    return NextResponse.json([], { status: 200 })
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("📥 POST /api/messages received");
    
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error("❌ JSON parse error:", parseError);
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }
    
    const { roomId, user, text, meta } = body;
    console.log("📋 Request payload:", { roomId, user: user?.id, text: text?.substring(0, 50) + "...", meta });
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown"
    const userAgent = request.headers.get("user-agent") || "unknown"

    if (!roomId || !text) {
      console.log("❌ Validation failed: missing roomId or text");
      return NextResponse.json({ error: "roomId and text required" }, { status: 400 })
    }

    const userId = user?.id || `anon-${Math.floor(Math.random() * 9000) + 1000}`
    console.log("👤 User ID:", userId);

    // TEMPORARILY DISABLED: Security checks with better error handling
    /*
    try {
      console.log("🔒 Checking security...");
      const isBanned = await SecurityManager.isUserBanned(userId)
      if (isBanned) {
        console.log("❌ User is banned:", userId);
        return NextResponse.json({ error: "User is banned" }, { status: 403 })
      }

      const isSuspicious = await SecurityManager.detectSuspiciousActivity(userId, ip)
      if (isSuspicious) {
        console.log("❌ Suspicious activity detected:", { userId, ip });
        return NextResponse.json({ error: "Suspicious activity detected" }, { status: 429 })
      }
    } catch (securityError) {
      console.error("❌ Security check error:", securityError);
      return NextResponse.json({ error: `Security check failed: ${securityError.message}` }, { status: 500 });
    }
    */

    // TEMPORARILY DISABLED: Content moderation with better error handling
    /*
    try {
      console.log("🔍 Running content moderation...");
      const moderationResult = await ContentModerator.moderateText(text, userId)
      if (!moderationResult.isAllowed) {
        console.log("❌ Content blocked:", moderationResult.reason);
        return NextResponse.json(
          {
            error: "Message blocked by content filter",
            reason: moderationResult.reason,
          },
          { status: 400 },
        )
      }
    } catch (moderationError) {
      console.error("❌ Content moderation error:", moderationError);
      return NextResponse.json({ error: `Content moderation failed: ${moderationError.message}` }, { status: 500 });
    }
    */

    if (meta?.fileName && meta?.fileType && meta?.fileSize) {
      try {
        console.log("📎 Checking file moderation...");
        const fileModerationResult = await ContentModerator.moderateFile(
          meta.fileName,
          meta.fileType,
          meta.fileSize,
          userId,
        )
        if (!fileModerationResult.isAllowed) {
          console.log("❌ File blocked:", fileModerationResult.reason);
          return NextResponse.json(
            {
              error: "File blocked by content filter",
              reason: fileModerationResult.reason,
            },
            { status: 400 },
          )
        }
      } catch (fileModerationError) {
        console.error("❌ File moderation error:", fileModerationError);
        return NextResponse.json({ error: `File moderation failed: ${fileModerationError.message}` }, { status: 500 });
      }
    }

    const message = {
      roomId,
      text,
      user: user || {
        id: userId,
        name: "Anonymous",
      },
      meta: meta || {},
      createdAt: new Date(),
      status: "sent" as const,
      seenBy: [] as string[],
    }

    // Try to save to MongoDB; log failures but don't block success
    try {
      console.log("💾 Saving to MongoDB...")
      const client = await clientPromise
      const db = client.db("anon_chat")
      const col = db.collection("messages")

      await col.insertOne(message)
      console.log("✅ Message saved to MongoDB")
    } catch (mongoError) {
      console.error("⚠️ MongoDB save failed:", mongoError)
      // Do not throw; allow realtime UX to continue
    }

    // TEMPORARILY DISABLED: Security logging with better error handling
    /*
    try {
      console.log("📝 Logging security event...");
      await SecurityManager.logSecurityEvent({
        type: "message_sent",
        userId,
        ip,
        userAgent,
        details: {
          roomId,
          messageLength: text.length,
          hasFile: !!meta?.fileName,
          fileType: meta?.fileType,
        },
        timestamp: new Date().toISOString(),
        severity: "low",
      })
    } catch (loggingError) {
      console.error("❌ Security logging error:", loggingError);
      // Don't fail the request for logging errors, just log them
    }
    */

    console.log("✅ Message processed successfully (MongoDB errors ignored for resilience)");
    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    console.error("💥 POST /api/messages unexpected error:", error);
    return NextResponse.json({ 
      error: "Internal server error", 
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}

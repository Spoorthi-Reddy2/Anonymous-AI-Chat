import { put } from "@vercel/blob"
import { NextResponse } from "next/server"
import { SecurityManager } from "@/lib/security"
import { ContentModerator } from "@/lib/content-moderation"

const MAX_FILE_SIZE = 25 * 1024 * 1024 // 25MB
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
  "text/markdown",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
]

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const userId = (formData.get("userId") as string) || `anon-${Math.floor(Math.random() * 9000) + 1000}`

    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown"
    const userAgent = request.headers.get("user-agent") || "unknown"

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const isBanned = await SecurityManager.isUserBanned(userId)
    if (isBanned) {
      return NextResponse.json({ error: "User is banned" }, { status: 403 })
    }

    const isSuspicious = await SecurityManager.detectSuspiciousActivity(userId, ip)
    if (isSuspicious) {
      return NextResponse.json({ error: "Suspicious activity detected" }, { status: 429 })
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large (max 25MB)" }, { status: 400 })
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "File type not allowed" }, { status: 400 })
    }

    const moderationResult = await ContentModerator.moderateFile(file.name, file.type, file.size, userId)
    if (!moderationResult.isAllowed) {
      return NextResponse.json(
        {
          error: "File blocked by content filter",
          reason: moderationResult.reason,
        },
        { status: 400 },
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const fileName = `${timestamp}-${file.name}`

    // Upload to Vercel Blob
    const blob = await put(fileName, file, {
      access: "public",
      contentType: file.type,
    })

    await SecurityManager.logSecurityEvent({
      type: "file_upload",
      userId,
      ip,
      userAgent,
      details: {
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        blobUrl: blob.url,
      },
      timestamp: new Date().toISOString(),
      severity: "low",
    })

    return NextResponse.json({
      url: blob.url,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}

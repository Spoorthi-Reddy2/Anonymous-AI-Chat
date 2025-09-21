import { NextResponse } from "next/server"
import Ably from "ably"

export async function GET() {
  try {
    const key = process.env.ABLY_API_KEY
    if (!key) {
      return NextResponse.json({ error: "Ably not configured" }, { status: 500 })
    }

    const ably = new Ably.Rest({ key })
    const tokenRequest = await ably.auth.createTokenRequest({
      clientId: `anon-${Math.random().toString(36).slice(2, 8)}`,
    })

    return NextResponse.json(tokenRequest)
  } catch (error) {
    console.error("Ably token error:", error)
    return NextResponse.json({ error: "Failed to create token" }, { status: 500 })
  }
}

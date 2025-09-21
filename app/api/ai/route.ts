import { type NextRequest, NextResponse } from "next/server"
import { takeToken, getCachedAI, setCachedAI } from "@/lib/rate-limiter"
import { CircuitBreaker } from "@/lib/circuit-breaker"

const geminiBreaker = new CircuitBreaker("gemini", 5, 30000)
const perplexityBreaker = new CircuitBreaker("perplexity", 5, 30000)

export async function POST(request: NextRequest) {
  try {
    const { query, provider = "gemini", systemPrompt, roomId = "default" } = await request.json()

    if (!query) {
      return NextResponse.json({ error: "query required" }, { status: 400 })
    }

    const ip = request.headers.get("x-forwarded-for") || request.ip || "anonymous"
    const rateLimitResult = await takeToken(`ai:${ip}`, 10, 60) // 10 requests per minute

    if (!rateLimitResult.ok) {
      return NextResponse.json(
        {
          error: "rate_limited",
          message: "Too many AI requests. Please wait before trying again.",
          retryAfter: rateLimitResult.retryAfter,
        },
        { status: 429 },
      )
    }

    const cached = await getCachedAI(provider, roomId, query, systemPrompt)
    if (cached) {
      return NextResponse.json({ reply: cached.reply, cached: true })
    }

    const breaker = provider === "gemini" ? geminiBreaker : perplexityBreaker
    const canExecute = await breaker.canExecute()

    if (!canExecute) {
      return NextResponse.json(
        {
          error: "service_unavailable",
          message: `${provider} service is temporarily unavailable. Please try again later.`,
        },
        { status: 503 },
      )
    }

    let apiUrl: string
    let headers: Record<string, string>
    let body: string

    if (provider === "gemini") {
      const apiKey = process.env.GEMINI_API_KEY
      if (!apiKey) {
        return NextResponse.json({ error: "Gemini API key not configured" }, { status: 500 })
      }

      apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`
      headers = { "Content-Type": "application/json" }

      const content = systemPrompt ? `${systemPrompt}\n\nUser: ${query}` : query

      body = JSON.stringify({
        contents: [{ parts: [{ text: content }] }],
      })
    } else if (provider === "perplexity") {
      const apiKey = process.env.PERPLEXITY_API_KEY
      if (!apiKey) {
        return NextResponse.json({ error: "Perplexity API key not configured" }, { status: 500 })
      }

      apiUrl = "https://api.perplexity.ai/chat/completions"
      headers = {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      }

      const messages = systemPrompt
        ? [
            { role: "system", content: systemPrompt },
            { role: "user", content: query },
          ]
        : [{ role: "user", content: query }]

      body = JSON.stringify({
        model: "llama-3.1-sonar-small-128k-online",
        messages,
      })
    } else {
      return NextResponse.json({ error: "Unsupported provider" }, { status: 400 })
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers,
        body,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`AI provider error (${provider}):`, errorText)

        await breaker.onFailure()

        return NextResponse.json({ error: "AI provider error", details: errorText }, { status: 502 })
      }

      const json = await response.json()

      // Normalize response based on provider
      let reply: string
      if (provider === "gemini") {
        reply = json?.candidates?.[0]?.content?.parts?.[0]?.text || "No response from Gemini"
      } else if (provider === "perplexity") {
        reply = json?.choices?.[0]?.message?.content || "No response from Perplexity"
      } else {
        reply = "Unknown provider response format"
      }

      await breaker.onSuccess()
      await setCachedAI(provider, roomId, query, reply, systemPrompt, 3600) // Cache for 1 hour

      return NextResponse.json({ reply })
    } catch (fetchError) {
      clearTimeout(timeoutId)

      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        await breaker.onFailure()
        return NextResponse.json({ error: "Request timeout", message: "AI request took too long" }, { status: 504 })
      }

      await breaker.onFailure()
      throw fetchError
    }
  } catch (error) {
    console.error("AI endpoint error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

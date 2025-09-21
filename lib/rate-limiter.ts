import { redis } from "./redis"
import crypto from "crypto"

// Token bucket rate limiter using Redis
export async function takeToken(key: string, capacity = 5, windowSeconds = 60) {
  const now = Math.floor(Date.now() / 1000)
  const bucketKey = `tb:${key}`

  // Get current bucket state
  const raw = await redis.get(bucketKey)
  const state = raw ? JSON.parse(raw as string) : { tokens: capacity, last: now }

  // Refill tokens based on elapsed time
  const elapsed = now - state.last
  const refill = Math.floor((elapsed * capacity) / windowSeconds)
  if (refill > 0) {
    state.tokens = Math.min(capacity, state.tokens + refill)
    state.last = now
  }

  if (state.tokens > 0) {
    state.tokens -= 1
    await redis.set(bucketKey, JSON.stringify(state), { ex: windowSeconds * 2 })
    return { ok: true, remaining: state.tokens }
  } else {
    return { ok: false, retryAfter: windowSeconds - elapsed }
  }
}

// AI response cache
export function promptKey(provider: string, roomId: string, prompt: string, systemPrompt?: string) {
  const content = `${provider}|${roomId}|${prompt}|${systemPrompt || ""}`
  const hash = crypto.createHash("sha256").update(content).digest("hex")
  return `ai_cache:${hash}`
}

export async function getCachedAI(provider: string, roomId: string, prompt: string, systemPrompt?: string) {
  const key = promptKey(provider, roomId, prompt, systemPrompt)
  const cached = await redis.get(key)
  return cached ? JSON.parse(cached as string) : null
}

export async function setCachedAI(
  provider: string,
  roomId: string,
  prompt: string,
  reply: string,
  systemPrompt?: string,
  ttlSeconds = 86400,
) {
  const key = promptKey(provider, roomId, prompt, systemPrompt)
  await redis.set(key, JSON.stringify({ reply, cachedAt: Date.now() }), { ex: ttlSeconds })
}

import type { AIProvider } from "@/hooks/use-ai-chat"

export function formatAIMessage(text: string, provider: AIProvider): string {
  // Clean up common AI response artifacts
  let cleaned = text.trim()

  // Remove common prefixes
  const prefixes = ["Here's my response:", "Here's the answer:", "Response:", "Answer:"]

  for (const prefix of prefixes) {
    if (cleaned.toLowerCase().startsWith(prefix.toLowerCase())) {
      cleaned = cleaned.slice(prefix.length).trim()
    }
  }

  // Ensure proper sentence ending
  if (cleaned && !cleaned.match(/[.!?]$/)) {
    cleaned += "."
  }

  return cleaned
}

export function getAIProviderDisplayName(provider: AIProvider): string {
  const names = {
    gemini: "Gemini",
    perplexity: "Perplexity",
  }
  return names[provider]
}

export function validateAIQuery(query: string): { isValid: boolean; error?: string } {
  const trimmed = query.trim()

  if (!trimmed) {
    return { isValid: false, error: "Query cannot be empty" }
  }

  if (trimmed.length > 2000) {
    return { isValid: false, error: "Query too long (max 2000 characters)" }
  }

  // Basic content filtering - extend as needed
  const inappropriate = ["hack", "exploit", "bypass"]
  const hasInappropriate = inappropriate.some((word) => trimmed.toLowerCase().includes(word))

  if (hasInappropriate) {
    return { isValid: false, error: "Query contains inappropriate content" }
  }

  return { isValid: true }
}

"use client"

import { useState } from "react"
import { getPersonalityPrompt } from "@/lib/ai-personalities"

export type AIProvider = "gemini" | "perplexity"

export interface AIResponse {
  reply: string
  provider: AIProvider
  personality: string
  timestamp: Date
}

export function useAIChat() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const askAI = async (
    query: string,
    provider: AIProvider = "gemini",
    personality = "helpful",
  ): Promise<AIResponse | null> => {
    if (!query.trim()) {
      setError("Query cannot be empty")
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const systemPrompt = getPersonalityPrompt(personality)

      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query.trim(),
          provider,
          systemPrompt,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const data = await response.json()

      return {
        reply: data.reply,
        provider,
        personality,
        timestamp: new Date(),
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to get AI response"
      setError(errorMessage)
      console.error("AI chat error:", err)
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const clearError = () => setError(null)

  return {
    askAI,
    isLoading,
    error,
    clearError,
  }
}

"use client"

import { useState, useCallback } from "react"
import type { Message } from "@/hooks/use-realtime-messages"

interface OptimisticMessage extends Message {
  isOptimistic?: boolean
  tempId?: string
}

export function useOptimisticMessages() {
  const [optimisticMessages, setOptimisticMessages] = useState<OptimisticMessage[]>([])

  const addOptimisticMessage = useCallback((message: Message) => {
    const tempId = `temp-${Date.now()}-${Math.random()}`
    const optimisticMessage: OptimisticMessage = {
      ...message,
      isOptimistic: true,
      tempId,
      _id: tempId,
    }

    setOptimisticMessages((prev) => [...prev, optimisticMessage])
    return tempId
  }, [])

  const removeOptimisticMessage = useCallback((tempId: string) => {
    setOptimisticMessages((prev) => prev.filter((msg) => msg.tempId !== tempId))
  }, [])

  const clearOptimisticMessages = useCallback(() => {
    setOptimisticMessages([])
  }, [])

  return {
    optimisticMessages,
    addOptimisticMessage,
    removeOptimisticMessage,
    clearOptimisticMessages,
  }
}

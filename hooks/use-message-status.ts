"use client"

import { useCallback } from "react"
import { getAblyClient } from "@/lib/ably"
import type Ably from "ably"

export function useMessageStatus(roomId: string, currentUserId: string) {
  const markMessageAsDelivered = useCallback(async (messageId: string) => {
    try {
      const response = await fetch(`/api/messages/${messageId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "delivered" }),
      })

      if (response.ok) {
        // Publish delivery update via Ably
        const ably = await getAblyClient()
        const channel = ably.channels.get(`room:${roomId}`)
        await channel.publish("message_status_update", {
          messageId,
          status: "delivered",
        })
      }
    } catch (error) {
      console.error("Failed to mark message as delivered:", error)
    }
  }, [roomId])

  const markMessageAsSeen = useCallback(async (messageId: string) => {
    try {
      const response = await fetch(`/api/messages/${messageId}/read`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserId }),
      })

      if (response.ok) {
        // Publish seen update via Ably
        const ably = await getAblyClient()
        const channel = ably.channels.get(`room:${roomId}`)
        await channel.publish("message_status_update", {
          messageId,
          status: "seen",
          seenBy: currentUserId,
        })
      }
    } catch (error) {
      console.error("Failed to mark message as seen:", error)
    }
  }, [roomId, currentUserId])

  const markAllMessagesAsSeen = useCallback(async (messageIds: string[]) => {
    try {
      const promises = messageIds.map(messageId => markMessageAsSeen(messageId))
      await Promise.all(promises)
    } catch (error) {
      console.error("Failed to mark messages as seen:", error)
    }
  }, [markMessageAsSeen])

  return {
    markMessageAsDelivered,
    markMessageAsSeen,
    markAllMessagesAsSeen,
  }
}

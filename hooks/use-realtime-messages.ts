"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { getAblyClient, closeAblyConnection } from "@/lib/ably"
import type Ably from "ably"

export interface Message {
  _id?: string
  roomId: string
  text: string
  user: {
    id: string
    name: string
    avatar?: string
    color?: string
  }
  meta?: Record<string, any>
  createdAt: Date | string
  reactions?: Record<string, string[]>
  status?: "sent" | "delivered" | "seen"
  seenBy?: string[]
  threadParentId?: string
  isForwarded?: boolean
  originalSender?: string
  isPinned?: boolean
  replyTo?: string
  replyCount?: number
  editHistory?: Array<{
    text: string
    editedAt: Date | string
    editedBy: string
  }>
  lastEditedAt?: Date | string
  lastEditedBy?: string
}

export function useRealtimeMessages(roomId: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [hasNextPage, setHasNextPage] = useState(true)
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false)
  const [oldestMessageId, setOldestMessageId] = useState<string | null>(null)
  const channelRef = useRef<Ably.RealtimeChannel | null>(null)
  const ablyRef = useRef<Ably.Realtime | null>(null)

  useEffect(() => {
    let mounted = true

    async function initializeRealtime() {
      try {
        const ably = await getAblyClient()
        if (!mounted) return

        ablyRef.current = ably
        channelRef.current = ably.channels.get(`room:${roomId}`)

        // Subscribe to new messages
        channelRef.current.subscribe("message", (message) => {
          if (!mounted) return
          const messageData = message.data as Message
          setMessages((prev) => [...prev, messageData])
        })

        // Subscribe to message status updates
        channelRef.current.subscribe("message_status_update", (message) => {
          if (!mounted) return
          const { messageId, status, seenBy } = message.data
          setMessages((prev) =>
            prev.map((msg) =>
              msg._id === messageId
                ? {
                    ...msg,
                    status,
                    seenBy: seenBy ? [...(msg.seenBy || []), seenBy] : msg.seenBy,
                  }
                : msg
            )
          )
        })

        // Handle connection state
        ably.connection.on("connected", () => {
          if (mounted) setIsConnected(true)
        })

        ably.connection.on("disconnected", () => {
          if (mounted) setIsConnected(false)
        })

        ably.connection.on("failed", () => {
          if (mounted) setIsConnected(false)
        })

        setIsConnected(ably.connection.state === "connected")
      } catch (error) {
        console.error("Failed to initialize Ably:", error)
        setIsConnected(false)
      }
    }

    initializeRealtime()

    return () => {
      mounted = false
      if (channelRef.current) {
        channelRef.current.unsubscribe()
      }
      closeAblyConnection()
      setIsConnected(false)
    }
  }, [roomId])

  const publishMessage = async (message: Omit<Message, "_id" | "createdAt">) => {
    if (!channelRef.current) {
      throw new Error("Channel not initialized")
    }

    const messageWithTimestamp = {
      ...message,
      createdAt: new Date(),
    }

    // Save to database first
    console.log("🔄 Publishing message:", messageWithTimestamp);
    
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(messageWithTimestamp),
      })

      let responseData;
      try {
        responseData = await response.json();
      } catch (parseError) {
        console.error("❌ Failed to parse response:", parseError);
        throw new Error("Invalid response from server");
      }

      console.log("📡 Backend response:", {
        status: response.status,
        ok: response.ok,
        data: responseData
      });

      if (!response.ok) {
        console.error("❌ Backend error:", responseData);
        const errorMessage = responseData?.error || responseData?.details || "Failed to save message";
        throw new Error(errorMessage);
      }

      console.log("✅ Message saved successfully:", responseData);

      // Then publish to real-time channel
      await channelRef.current.publish("message", messageWithTimestamp)
    } catch (error) {
      console.error("💥 Publish error:", error);
      throw error;
    }
  }

  const loadMessages = async () => {
    try {
      const response = await fetch(`/api/messages?roomId=${encodeURIComponent(roomId)}&limit=50`)
      if (response.ok) {
        const loadedMessages = await response.json()
        setMessages(loadedMessages)

        if (loadedMessages.length > 0) {
          setOldestMessageId(loadedMessages[0]._id)
          setHasNextPage(loadedMessages.length === 50)
        } else {
          setHasNextPage(false)
        }
      }
    } catch (error) {
      console.error("Failed to load messages:", error)
    }
  }

  const loadOlderMessages = useCallback(async () => {
    if (!hasNextPage || isFetchingNextPage || !oldestMessageId) return

    setIsFetchingNextPage(true)
    try {
      const response = await fetch(
        `/api/messages?roomId=${encodeURIComponent(roomId)}&before=${oldestMessageId}&limit=50`,
      )

      if (response.ok) {
        const olderMessages = await response.json()

        if (olderMessages.length > 0) {
          setMessages((prev) => [...olderMessages, ...prev])
          setOldestMessageId(olderMessages[0]._id)
          setHasNextPage(olderMessages.length === 50)
        } else {
          setHasNextPage(false)
        }
      }
    } catch (error) {
      console.error("Failed to load older messages:", error)
    } finally {
      setIsFetchingNextPage(false)
    }
  }, [roomId, oldestMessageId, hasNextPage, isFetchingNextPage])

  return {
    messages,
    setMessages,
    publishMessage,
    loadMessages,
    isConnected,
    hasNextPage,
    isFetchingNextPage,
    loadOlderMessages,
  }
}

"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { getAblyClient } from "@/lib/ably"
import type Ably from "ably"

export interface TypingUser {
  userId: string
  userName: string
  timestamp: number
}

export function useTypingIndicator(roomId: string, currentUserId: string) {
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([])
  const [isTyping, setIsTyping] = useState(false)
  const channelRef = useRef<Ably.RealtimeChannel | null>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastTypingTimeRef = useRef<number>(0)

  useEffect(() => {
    let mounted = true

    const initializeTyping = async () => {
      try {
        const ably = await getAblyClient()
        const channel = ably.channels.get(`room:${roomId}:typing`)
        channelRef.current = channel

        // Subscribe to typing events
        channel.subscribe("typing_start", (message) => {
          if (!mounted) return
          const { userId, userName } = message.data
          if (userId !== currentUserId) {
            setTypingUsers(prev => {
              const filtered = prev.filter(u => u.userId !== userId)
              return [...filtered, { userId, userName, timestamp: Date.now() }]
            })
          }
        })

        channel.subscribe("typing_stop", (message) => {
          if (!mounted) return
          const { userId } = message.data
          if (userId !== currentUserId) {
            setTypingUsers(prev => prev.filter(u => u.userId !== userId))
          }
        })
      } catch (error) {
        console.error("Failed to initialize typing indicator:", error)
      }
    }

    initializeTyping()

    return () => {
      mounted = false
      if (channelRef.current) {
        channelRef.current.unsubscribe()
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
    }
  }, [roomId, currentUserId])

  // Clean up expired typing indicators
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      setTypingUsers(prev => prev.filter(user => now - user.timestamp < 5000))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const startTyping = useCallback(async (userName: string) => {
    if (!channelRef.current || isTyping) return

    try {
      await channelRef.current.publish("typing_start", {
        userId: currentUserId,
        userName,
      })
      setIsTyping(true)
      lastTypingTimeRef.current = Date.now()

      // Auto-stop typing after 3 seconds of inactivity
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping()
      }, 3000)
    } catch (error) {
      console.error("Failed to start typing:", error)
    }
  }, [currentUserId, isTyping])

  const stopTyping = useCallback(async () => {
    if (!channelRef.current || !isTyping) return

    try {
      await channelRef.current.publish("typing_stop", {
        userId: currentUserId,
      })
      setIsTyping(false)
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
        typingTimeoutRef.current = null
      }
    } catch (error) {
      console.error("Failed to stop typing:", error)
    }
  }, [currentUserId, isTyping])

  const handleTyping = useCallback((userName: string) => {
    const now = Date.now()
    if (now - lastTypingTimeRef.current > 1000) {
      startTyping(userName)
    } else {
      // Reset the timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping()
      }, 3000)
    }
  }, [startTyping, stopTyping])

  return {
    typingUsers,
    isTyping,
    startTyping,
    stopTyping,
    handleTyping,
  }
}
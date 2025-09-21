"use client"

import { useState, useEffect, useCallback } from "react"
import { getAblyClient } from "@/lib/ably"
import type { AnonymousUser } from "./use-anonymous-user"
import type Ably from "ably"
import { getUserThreadActivity } from "@/lib/thread-activity"

export interface PresenceUser extends AnonymousUser {
  lastSeen: Date
  isTyping: boolean
  status: UserStatus
  typingThreadId?: string | null
}

export type UserStatus = "online" | "away" | "busy" | "invisible"

export function usePresence(roomId: string, currentUser: AnonymousUser | null) {
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [channel, setChannel] = useState<Ably.RealtimeChannel | null>(null)
  const [status, setStatusState] = useState<UserStatus>("online")

  useEffect(() => {
    if (!currentUser || !roomId) return

    let ablyClient: Ably.Realtime
    let presenceChannel: Ably.RealtimeChannel

    const initializePresence = async () => {
      try {
        ablyClient = await getAblyClient()
        presenceChannel = ablyClient.channels.get(`room:${roomId}:presence`)
        setChannel(presenceChannel)

        await presenceChannel.presence.enter({
          ...currentUser,
          lastSeen: new Date(),
          isTyping: false,
          status,
          typingThreadId: null,
        })

        presenceChannel.presence.subscribe((presenceMessage: Ably.Types.PresenceMessage) => {
          presenceChannel.presence.get((err: Ably.Types.ErrorInfo | null, members?: Ably.Types.PresenceMessage[]) => {
            if (!err && members) {
              const users = members
                .filter((member) => member.clientId !== currentUser.id)
                .map((member) => ({
                  ...(member.data as any),
                  lastSeen: new Date((member.data as any).lastSeen),
                  status: ((member.data as any).status as UserStatus) || "online",
                  typingThreadId: (member.data as any).typingThreadId ?? null,
                }))
              setOnlineUsers(users)
            }
          })
        })

        setIsConnected(true)
      } catch (error) {
        console.error("[v0] Failed to initialize presence:", error)
        setIsConnected(false)
      }
    }

    initializePresence()

    return () => {
      if (presenceChannel) {
        try {
          presenceChannel.presence.leave()
        } catch (err) {
          console.warn("[v0] Presence leave failed:", err)
        }
        try {
          presenceChannel.unsubscribe()
        } catch (err) {
          console.warn("[v0] Presence unsubscribe failed:", err)
        }
      }
    }
  }, [roomId, currentUser, status])

  const updateTypingStatus = useCallback(
    async (isTyping: boolean, threadId?: string | null) => {
      if (!channel || !currentUser) return

      try {
        await channel.presence.update({
          ...currentUser,
          lastSeen: status === "invisible" ? undefined : new Date(),
          isTyping,
          status,
          typingThreadId: isTyping ? threadId ?? null : null,
        })
      } catch (error) {
        console.error("[v0] Failed to update typing status:", error)
      }
    },
    [channel, currentUser, status],
  )

  const updateLastSeen = useCallback(async () => {
    if (!channel || !currentUser) return

    try {
      await channel.presence.update({
        ...currentUser,
        lastSeen: status === "invisible" ? undefined : new Date(),
        isTyping: false,
        status,
        typingThreadId: null,
      })
    } catch (error) {
      console.error("[v0] Failed to update last seen:", error)
    }
  }, [channel, currentUser, status])

  const updateStatus = useCallback(
    async (newStatus: UserStatus) => {
      setStatusState(newStatus)
      if (!channel || !currentUser) return
      try {
        await channel.presence.update({
          ...currentUser,
          lastSeen: newStatus === "invisible" ? undefined : new Date(),
          isTyping: false,
          status: newStatus,
          typingThreadId: null,
        })
      } catch (error) {
        console.error("[v0] Failed to update status:", error)
      }
    },
    [channel, currentUser],
  )

  return {
    onlineUsers,
    isConnected,
    updateTypingStatus,
    updateLastSeen,
    status,
    updateStatus,
    getLastActiveInThread: (userId: string, threadId: string) => getUserThreadActivity(userId, threadId),
  }
}

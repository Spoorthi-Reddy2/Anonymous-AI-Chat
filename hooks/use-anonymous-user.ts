"use client"

import { useState, useEffect } from "react"
import { generateAvatar } from "@/lib/avatar-generator"

export interface AnonymousUser {
  id: string
  name: string
  color: string
  avatar: string
}

const COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
]

export function useAnonymousUser() {
  const [user, setUser] = useState<AnonymousUser | null>(null)

  useEffect(() => {
    // Check if user exists in localStorage
    const savedUser = localStorage.getItem("anon-chat-user")
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser)
        if (!parsedUser.avatar) {
          parsedUser.avatar = generateAvatar(parsedUser.id)
        }
        setUser(parsedUser)
        return
      } catch {
        // Invalid saved user, create new one
      }
    }

    // Create new anonymous user
    const userId = `anon-${Math.floor(Math.random() * 9000) + 1000}`
    const color = COLORS[Math.floor(Math.random() * COLORS.length)]
    const newUser: AnonymousUser = {
      id: userId,
      name: userId,
      color,
      avatar: generateAvatar(userId),
    }

    setUser(newUser)
    localStorage.setItem("anon-chat-user", JSON.stringify(newUser))
  }, [])

  const updateUserName = (newName: string) => {
    if (!user) return

    const updatedUser = { ...user, name: newName.trim() || user.id }
    setUser(updatedUser)
    localStorage.setItem("anon-chat-user", JSON.stringify(updatedUser))
  }

  const updateUserAvatar = (newAvatar: string) => {
    if (!user) return

    const updatedUser = { ...user, avatar: newAvatar }
    setUser(updatedUser)
    localStorage.setItem("anon-chat-user", JSON.stringify(updatedUser))
  }

  return { user, updateUserName, updateUserAvatar }
}

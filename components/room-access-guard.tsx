"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Lock, Key } from "lucide-react"
import { isPrivateRoom } from "@/lib/room-utils"

interface RoomAccessGuardProps {
  roomId: string
  children: React.ReactNode
}

export function RoomAccessGuard({ roomId, children }: RoomAccessGuardProps) {
  const [hasAccess, setHasAccess] = useState(false)
  const [password, setPassword] = useState("")
  const [inviteCode, setInviteCode] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    checkAccess()
  }, [roomId])

  const checkAccess = () => {
    if (!isPrivateRoom(roomId)) {
      setHasAccess(true)
      setIsLoading(false)
      return
    }

    // Check if user already has access (stored in localStorage)
    const accessKey = `room-access-${roomId}`
    const hasStoredAccess = localStorage.getItem(accessKey)

    if (hasStoredAccess) {
      setHasAccess(true)
      setIsLoading(false)
      return
    }

    // Check if room exists
    const roomInfo = localStorage.getItem(`room-${roomId}`)
    if (!roomInfo) {
      setError("Room not found or no longer available")
      setIsLoading(false)
      return
    }

    setIsLoading(false)
  }

  const handleAccess = () => {
    const roomInfo = localStorage.getItem(`room-${roomId}`)
    if (!roomInfo) {
      setError("Room not found")
      return
    }

    try {
      const room = JSON.parse(roomInfo)

      // Check invite code first
      if (inviteCode && room.inviteCode === inviteCode.toUpperCase()) {
        grantAccess()
        return
      }

      // Check password if required
      if (room.password && password === room.password) {
        grantAccess()
        return
      }

      // If no password required and invite code matches
      if (!room.password && room.inviteCode === inviteCode.toUpperCase()) {
        grantAccess()
        return
      }

      setError("Invalid invite code or password")
    } catch (error) {
      setError("Failed to verify access")
    }
  }

  const grantAccess = () => {
    localStorage.setItem(`room-access-${roomId}`, "granted")
    setHasAccess(true)
    setError("")
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading room...</p>
        </div>
      </div>
    )
  }

  if (hasAccess) {
    return <>{children}</>
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-md p-6">
        <div className="text-center mb-6">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Private Room Access</h2>
          <p className="text-sm text-muted-foreground">
            This is a private room. Enter the invite code or password to join.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Key className="h-3 w-3" />
              Invite Code
            </label>
            <Input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="Enter invite code"
              maxLength={6}
              className="font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Lock className="h-3 w-3" />
              Password (if required)
            </label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              maxLength={20}
            />
          </div>

          {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

          <Button onClick={handleAccess} disabled={!inviteCode.trim()} className="w-full">
            Join Room
          </Button>
        </div>
      </Card>
    </div>
  )
}

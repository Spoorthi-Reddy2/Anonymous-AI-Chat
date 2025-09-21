"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Users, Hash, Share2, Search, Download } from "lucide-react"
import { ConnectionStatus } from "@/components/connection-status"
import { UserSettings } from "@/components/user-settings"
import { PresenceIndicator } from "@/components/presence-indicator"
import type { AnonymousUser } from "@/hooks/use-anonymous-user"
import type { PresenceUser } from "@/hooks/use-presence"
import { usePresence, type UserStatus } from "@/hooks/use-presence"
import Link from "next/link"
import { useState } from "react"

interface RoomHeaderProps {
  roomId: string
  user: AnonymousUser | null
  onUpdateUserName: (name: string) => void
  isConnected: boolean
  memberCount?: number
  onlineUsers?: PresenceUser[]
  onSearchClick?: () => void
  onExportClick?: () => void
}

export function RoomHeader({
  roomId,
  user,
  onUpdateUserName,
  isConnected,
  memberCount,
  onlineUsers = [],
  onSearchClick,
  onExportClick,
}: RoomHeaderProps) {
  const [copied, setCopied] = useState(false)

  const { onlineUsers: presenceUsers, status, updateStatus } = usePresence(roomId, user)
  const effectiveUsers = presenceUsers.length > 0 ? presenceUsers : onlineUsers

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy URL:", error)
    }
  }

  const formatRoomName = (id: string) => {
    return id
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  return (
    <Card className="p-4 bg-card border-b rounded-none">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <h1 className="font-semibold text-lg">{formatRoomName(roomId)}</h1>
              <Badge variant="outline" className="text-xs">
                {isConnected ? "Live" : "Offline"}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                <span>Anonymous Chat</span>
                {effectiveUsers.length > 0 && <span>• {effectiveUsers.length} online</span>}
              </div>
              <ConnectionStatus isConnected={isConnected} />
            </div>
            {effectiveUsers.length > 0 && (
              <div className="mt-2">
                <PresenceIndicator users={effectiveUsers} />
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onSearchClick && (
            <Button variant="ghost" size="sm" onClick={onSearchClick} className="gap-2">
              <Search className="h-3 w-3" />
              Search
            </Button>
          )}
          {onExportClick && (
            <Button variant="ghost" size="sm" onClick={onExportClick} className="gap-2">
              <Download className="h-3 w-3" />
              Export
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={handleShare} className="gap-2">
            <Share2 className="h-3 w-3" />
            {copied ? "Copied!" : "Share"}
          </Button>
          <UserSettings user={user} onUpdateName={onUpdateUserName} status={status as UserStatus} onUpdateStatus={updateStatus} />
        </div>
      </div>
    </Card>
  )
}

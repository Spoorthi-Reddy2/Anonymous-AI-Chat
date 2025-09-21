"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Users, ChevronDown, ChevronUp } from "lucide-react"
import type { PresenceUser } from "@/hooks/use-presence"
import type { UserStatus } from "@/hooks/use-presence"
import { formatLastSeen } from "@/lib/date"

interface OnlineUsersListProps {
  users: PresenceUser[]
  className?: string
}

export function OnlineUsersList({ users, className }: OnlineUsersListProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const onlineUsers = users
    .filter((user) => Date.now() - user.lastSeen.getTime() < 5 * 60 * 1000)
    .filter((user) => user.status !== "invisible")
  const typingUsers = users.filter((user) => user.isTyping)

  const displayUsers = isExpanded ? onlineUsers : onlineUsers.slice(0, 6)

  const statusToColor: Record<UserStatus, string> = {
    online: "bg-green-500",
    away: "bg-yellow-500",
    busy: "bg-red-500",
    invisible: "bg-gray-400",
  }

  if (onlineUsers.length === 0) {
    return null
  }

  return (
    <Card className={`p-3 bg-muted/50 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Online ({onlineUsers.length})</span>
        </div>
        {onlineUsers.length > 6 && (
          <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)} className="h-6 px-2">
            {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {displayUsers.map((user) => (
          <div key={user.id} className="flex items-center gap-2">
            <div className="relative">
              <Avatar className="h-6 w-6">
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                <AvatarFallback className="text-xs">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-background ${statusToColor[user.status]}`} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm truncate block" style={{ color: user.color }}>
                {user.name}
              </span>
              {!user.isTyping && (
                <span className="text-[10px] text-muted-foreground">{formatLastSeen(user.lastSeen)}</span>
              )}
            </div>
            {user.isTyping && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                typing...
              </Badge>
            )}
          </div>
        ))}
      </div>

      {typingUsers.length > 0 && (
        <div className="mt-3 pt-2 border-t border-border/50">
          <div className="flex items-center gap-2">
            <div className="flex items-center space-x-1">
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" />
            </div>
            <span className="text-xs text-muted-foreground">
              {typingUsers.length === 1
                ? `${typingUsers[0].name} is typing...`
                : `${typingUsers.length} people are typing...`}
            </span>
          </div>
        </div>
      )}
    </Card>
  )
}

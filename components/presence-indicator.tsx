"use client"

import type { PresenceUser } from "@/hooks/use-presence"
import type { UserStatus } from "@/hooks/use-presence"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatLastSeen } from "@/lib/date"

interface PresenceIndicatorProps {
  users: PresenceUser[]
  className?: string
  threadId?: string
}

export function PresenceIndicator({ users, className, threadId }: PresenceIndicatorProps) {
  const onlineUsers = users
    .filter((user) => Date.now() - user.lastSeen.getTime() < 5 * 60 * 1000)
    .filter((user) => user.status !== "invisible")
  const typingUsers = users.filter((user) => user.isTyping && (!threadId || user.typingThreadId === threadId))

  const statusToColor: Record<UserStatus, string> = {
    online: "bg-green-500",
    away: "bg-yellow-500",
    busy: "bg-red-500",
    invisible: "bg-gray-400",
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {onlineUsers.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {onlineUsers.slice(0, 5).map((user) => (
              <div key={user.id} className="relative">
                <Avatar className="h-6 w-6 border-2 border-background">
                  <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                  <AvatarFallback className="text-xs">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-background ${statusToColor[user.status]}`} />
              </div>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {onlineUsers.length} online
            {onlineUsers.length > 5 && ` (+${onlineUsers.length - 5} more)`}
          </span>
        </div>
      )}

      {typingUsers.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="flex items-center space-x-1">
            <div className="flex space-x-1">
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" />
            </div>
          </div>
          <span className="text-xs text-muted-foreground">
            {typingUsers.length === 1
              ? `${typingUsers[0].name} is typing...`
              : `${typingUsers.length} people are typing...`}
          </span>
        </div>
      )}
    </div>
  )
}

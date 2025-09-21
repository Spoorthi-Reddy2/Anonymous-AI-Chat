"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { FormattedMessage } from "@/components/formatted-message"
import { Pin, ChevronDown, ChevronUp, X } from "lucide-react"

interface PinnedMessage {
  _id: string
  messageId: string
  roomId: string
  pinnedBy: string
  pinnedAt: string
  message: {
    text: string
    user: {
      id: string
      name: string
      avatar?: string
      color?: string
    }
    createdAt: string
  }
}

interface PinnedMessagesProps {
  roomId: string
  currentUserId?: string
  onUnpinMessage?: (messageId: string) => void
}

export function PinnedMessages({ roomId, currentUserId, onUnpinMessage }: PinnedMessagesProps) {
  const [pinnedMessages, setPinnedMessages] = useState<PinnedMessage[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const fetchPinnedMessages = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/rooms/${roomId}/pinned`)
      if (response.ok) {
        const data = await response.json()
        setPinnedMessages(data)
      }
    } catch (error) {
      console.error("Failed to fetch pinned messages:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPinnedMessages()
  }, [roomId])

  const handleUnpin = async (messageId: string) => {
    try {
      const response = await fetch(`/api/messages/${messageId}/pin?roomId=${roomId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setPinnedMessages((prev) => prev.filter((p) => p.messageId !== messageId))
        onUnpinMessage?.(messageId)
      }
    } catch (error) {
      console.error("Failed to unpin message:", error)
    }
  }

  if (pinnedMessages.length === 0) {
    return null
  }

  return (
    <Card className="mx-4 mt-4 bg-accent/50 border-accent">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between p-3 h-auto">
            <div className="flex items-center gap-2">
              <Pin className="h-4 w-4 text-accent-foreground" />
              <span className="font-medium">Pinned Messages</span>
              <Badge variant="secondary" className="text-xs">
                {pinnedMessages.length}
              </Badge>
            </div>
            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="px-3 pb-3">
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {pinnedMessages.map((pinned) => (
              <div key={pinned._id} className="bg-background rounded-lg p-3 relative group">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {pinned.message.user.avatar ? (
                        <img
                          src={pinned.message.user.avatar || "/placeholder.svg"}
                          alt={`${pinned.message.user.name}'s avatar`}
                          className="h-4 w-4 rounded-full"
                        />
                      ) : (
                        <div
                          className="h-4 w-4 rounded-full"
                          style={{ backgroundColor: pinned.message.user.color || "#6b7280" }}
                        />
                      )}
                      <span className="text-xs font-medium">{pinned.message.user.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(pinned.message.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <FormattedMessage text={pinned.message.text} className="text-sm" />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                    onClick={() => handleUnpin(pinned.messageId)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

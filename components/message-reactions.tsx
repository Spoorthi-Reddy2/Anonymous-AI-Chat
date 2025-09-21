"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Plus } from "lucide-react"

interface MessageReactionsProps {
  messageId: string
  reactions?: Record<string, string[]>
  currentUserId?: string
  onReactionToggle: (messageId: string, emoji: string, userId: string) => void
}

const REACTION_EMOJIS = [
  "👍", "👎", "❤️", "😂", "😮", "😢", "😡", "🎉", "🔥", "💯",
  "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "🙂", "🙃", "😉",
  "👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤏", "✌️", "🤞", "🤟"
]

export function MessageReactions({
  messageId,
  reactions = {},
  currentUserId,
  onReactionToggle,
}: MessageReactionsProps) {
  const [showPicker, setShowPicker] = useState(false)

  const handleReactionClick = (emoji: string) => {
    if (!currentUserId) return
    onReactionToggle(messageId, emoji, currentUserId)
    setShowPicker(false)
  }

  const hasReactions = Object.keys(reactions).length > 0

  return (
    <div className="flex items-center gap-1 mt-1">
      {/* Existing reactions */}
      {Object.entries(reactions).map(([emoji, userIds]) => {
        const hasUserReacted = currentUserId && userIds.includes(currentUserId)
        return (
          <Button
            key={emoji}
            variant={hasUserReacted ? "default" : "outline"}
            size="sm"
            className="h-6 px-2 text-xs"
            onClick={() => handleReactionClick(emoji)}
          >
            <span className="mr-1">{emoji}</span>
            <span>{userIds.length}</span>
          </Button>
        )
      })}

      {/* Add reaction button */}
      <Popover open={showPicker} onOpenChange={setShowPicker}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-60 hover:opacity-100">
            <Plus className="h-3 w-3" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3" align="start">
          <div className="space-y-3">
            <div className="text-xs font-medium text-muted-foreground">Quick Reactions</div>
            <div className="grid grid-cols-6 gap-1">
              {REACTION_EMOJIS.slice(0, 12).map((emoji) => (
                <Button
                  key={emoji}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-lg hover:bg-accent transition-colors"
                  onClick={() => handleReactionClick(emoji)}
                >
                  {emoji}
                </Button>
              ))}
            </div>
            <div className="text-xs font-medium text-muted-foreground">More Reactions</div>
            <div className="grid grid-cols-6 gap-1">
              {REACTION_EMOJIS.slice(12).map((emoji) => (
                <Button
                  key={emoji}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-lg hover:bg-accent transition-colors"
                  onClick={() => handleReactionClick(emoji)}
                >
                  {emoji}
                </Button>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

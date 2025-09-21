"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Send, X } from "lucide-react"
import type { Message } from "@/hooks/use-realtime-messages"

interface ThreadReplyProps {
  parentMessage: Message
  onSendReply: (text: string) => void
  onClose: () => void
  disabled?: boolean
}

export function ThreadReply({
  parentMessage,
  onSendReply,
  onClose,
  disabled = false,
}: ThreadReplyProps) {
  const [replyText, setReplyText] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyText.trim() || disabled) return

    onSendReply(replyText.trim())
    setReplyText("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    } else if (e.key === "Escape") {
      onClose()
    }
  }

  return (
    <Card className="p-4 border-t bg-muted/30">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <div className="text-xs text-muted-foreground mb-2">
            Replying to <span className="font-medium">{parentMessage.user.name}</span>
          </div>
          <div className="text-sm bg-background p-2 rounded border mb-3 max-h-20 overflow-y-auto">
            {parentMessage.text}
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a reply..."
              disabled={disabled}
              className="flex-1"
              autoFocus
            />
            <Button type="submit" disabled={!replyText.trim() || disabled} size="sm">
              <Send className="h-4 w-4" />
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </Card>
  )
}

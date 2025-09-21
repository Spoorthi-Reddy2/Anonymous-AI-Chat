"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpLeft } from "lucide-react"
import type { Message } from "@/hooks/use-realtime-messages"

interface MessageQuoteProps {
  quotedMessage: Message
  onScrollToMessage?: () => void
  className?: string
}

export function MessageQuote({
  quotedMessage,
  onScrollToMessage,
  className,
}: MessageQuoteProps) {
  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + "..."
  }

  return (
    <Card className={`p-3 bg-muted/30 border-l-4 border-l-primary ${className}`}>
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-xs text-muted-foreground mb-1">
            {quotedMessage.isForwarded ? "Forwarded from" : "Replying to"} {quotedMessage.user.name}
          </div>
          <div className="text-sm text-foreground">
            {truncateText(quotedMessage.text)}
          </div>
        </div>
        {onScrollToMessage && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onScrollToMessage}
            className="h-6 w-6 p-0 opacity-60 hover:opacity-100"
          >
            <ArrowUpLeft className="h-3 w-3" />
          </Button>
        )}
      </div>
    </Card>
  )
}

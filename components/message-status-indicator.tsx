"use client"

import { Check, CheckCheck } from "lucide-react"
import { cn } from "@/lib/utils"

interface MessageStatusIndicatorProps {
  status?: "sent" | "delivered" | "seen"
  seenBy?: string[]
  isOwnMessage?: boolean
  className?: string
}

export function MessageStatusIndicator({
  status = "sent",
  seenBy = [],
  isOwnMessage = false,
  className,
}: MessageStatusIndicatorProps) {
  if (!isOwnMessage) return null

  const getStatusIcon = () => {
    switch (status) {
      case "sent":
        return <Check className="h-3 w-3 text-muted-foreground" />
      case "delivered":
        return <CheckCheck className="h-3 w-3 text-muted-foreground" />
      case "seen":
        return <CheckCheck className="h-3 w-3 text-blue-500" />
      default:
        return <Check className="h-3 w-3 text-muted-foreground" />
    }
  }

  const getTooltipText = () => {
    switch (status) {
      case "sent":
        return "Sent"
      case "delivered":
        return "Delivered"
      case "seen":
        return seenBy.length > 0 ? `Seen by ${seenBy.length} user${seenBy.length > 1 ? 's' : ''}` : "Seen"
      default:
        return "Sent"
    }
  }

  return (
    <div
      className={cn("flex items-center", className)}
      title={getTooltipText()}
    >
      {getStatusIcon()}
    </div>
  )
}

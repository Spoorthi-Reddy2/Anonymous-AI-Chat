"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Send, X, Search } from "lucide-react"
import type { Message } from "@/hooks/use-realtime-messages"

interface MessageForwardModalProps {
  message: Message | null
  isOpen: boolean
  onClose: () => void
  onForward: (targetRoomId: string) => void
  disabled?: boolean
}

export function MessageForwardModal({
  message,
  isOpen,
  onClose,
  onForward,
  disabled = false,
}: MessageForwardModalProps) {
  const [targetRoomId, setTargetRoomId] = useState("")
  const [searchQuery, setSearchQuery] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetRoomId.trim() || disabled) return

    onForward(targetRoomId.trim())
    setTargetRoomId("")
    setSearchQuery("")
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    } else if (e.key === "Escape") {
      onClose()
    }
  }

  if (!message) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Forward Message</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Original message preview */}
          <Card className="p-3 bg-muted/30">
            <div className="text-xs text-muted-foreground mb-1">
              From: {message.user.name}
            </div>
            <div className="text-sm">{message.text}</div>
          </Card>

          {/* Target room input */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Forward to room:
              </label>
              <div className="flex gap-2">
                <Input
                  value={targetRoomId}
                  onChange={(e) => setTargetRoomId(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter room ID (e.g., general, dev-team)"
                  disabled={disabled}
                  className="flex-1"
                />
                <Button type="submit" disabled={!targetRoomId.trim() || disabled}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </form>

          {/* Quick room suggestions */}
          <div className="space-y-2">
            <div className="text-sm font-medium">Quick forward to:</div>
            <div className="flex flex-wrap gap-2">
              {["general", "random", "dev-team", "design", "announcements"].map((room) => (
                <Button
                  key={room}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setTargetRoomId(room)
                  }}
                  disabled={disabled}
                >
                  #{room}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card } from "@/components/ui/card"
import { History, Eye } from "lucide-react"
import { LiveTimestamp } from "@/components/live-timestamp"
import type { Message } from "@/hooks/use-realtime-messages"

interface MessageEditHistoryProps {
  message: Message
  className?: string
}

export function MessageEditHistory({ message, className }: MessageEditHistoryProps) {
  const [showHistory, setShowHistory] = useState(false)

  if (!message.editHistory || message.editHistory.length === 0) {
    return null
  }

  const sortedHistory = [...message.editHistory].reverse() // Show newest first

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowHistory(true)}
        className={`h-4 px-1 text-xs text-muted-foreground hover:text-foreground ${className}`}
      >
        <History className="h-3 w-3 mr-1" />
        edited
      </Button>

      <Dialog open={showHistory} onOpenChange={setShowHistory}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Message Edit History
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 overflow-y-auto max-h-[60vh]">
            {/* Current version */}
            <Card className="p-4 bg-accent/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-accent-foreground">Current Version</span>
                <LiveTimestamp 
                  timestamp={message.lastEditedAt || message.createdAt} 
                  className="text-xs text-muted-foreground"
                />
              </div>
              <p className="text-sm">{message.text}</p>
            </Card>

            {/* Edit history */}
            {sortedHistory.map((edit, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">
                    Version {sortedHistory.length - index}
                  </span>
                  <LiveTimestamp 
                    timestamp={edit.editedAt} 
                    className="text-xs text-muted-foreground"
                  />
                </div>
                <p className="text-sm">{edit.text}</p>
                <div className="text-xs text-muted-foreground mt-2">
                  Edited by {edit.editedBy}
                </div>
              </Card>
            ))}

            {/* Original message */}
            <Card className="p-4 bg-muted/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">Original Message</span>
                <LiveTimestamp 
                  timestamp={message.createdAt} 
                  className="text-xs text-muted-foreground"
                />
              </div>
              <p className="text-sm">{message.text}</p>
            </Card>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

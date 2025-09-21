"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, Calendar, FileText, ImageIcon, Settings } from "lucide-react"
import { LiveTimestamp } from "@/components/live-timestamp"
import type { Message } from "@/hooks/use-realtime-messages"

interface ConversationExportProps {
  messages: Message[]
  roomId: string
  isOpen: boolean
  onClose: () => void
}

interface ExportOptions {
  format: "txt" | "pdf"
  dateRange: "all" | "last30" | "custom"
  customFrom?: string
  customTo?: string
  includeMedia: boolean
  redactSensitive: boolean
  includeTimestamps: boolean
  includeReactions: boolean
}

export function ConversationExport({ messages, roomId, isOpen, onClose }: ConversationExportProps) {
  const [options, setOptions] = useState<ExportOptions>({
    format: "txt",
    dateRange: "all",
    includeMedia: true,
    redactSensitive: false,
    includeTimestamps: true,
    includeReactions: true,
  })
  const [isExporting, setIsExporting] = useState(false)

  const getFilteredMessages = () => {
    let filteredMessages = messages

    // Apply date range filter
    if (options.dateRange === "last30") {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      filteredMessages = filteredMessages.filter(msg => 
        new Date(msg.createdAt) >= thirtyDaysAgo
      )
    } else if (options.dateRange === "custom" && options.customFrom && options.customTo) {
      const fromDate = new Date(options.customFrom)
      const toDate = new Date(options.customTo)
      filteredMessages = filteredMessages.filter(msg => {
        const msgDate = new Date(msg.createdAt)
        return msgDate >= fromDate && msgDate <= toDate
      })
    }

    return filteredMessages.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
  }

  const formatMessageForExport = (message: Message) => {
    let formattedMessage = ""

    // Timestamp
    if (options.includeTimestamps) {
      const timestamp = new Date(message.createdAt).toLocaleString()
      formattedMessage += `[${timestamp}] `
    }

    // Sender
    const sender = options.redactSensitive ? "User" : message.user.name
    formattedMessage += `${sender}: `

    // Message content
    if (message.isForwarded) {
      formattedMessage += `[Forwarded from ${message.originalSender}] `
    }

    if (message.replyTo) {
      formattedMessage += `[Reply] `
    }

    formattedMessage += message.text

    // File attachments
    if (message.meta?.fileUrl) {
      if (options.includeMedia) {
        formattedMessage += ` [File: ${message.meta.fileName}]`
      } else {
        formattedMessage += ` [File attachment]`
      }
    }

    // Voice messages
    if (message.meta?.isVoiceMessage) {
      formattedMessage += ` [Voice message - ${Math.floor((message.meta.duration || 0) / 60)}:${((message.meta.duration || 0) % 60).toString().padStart(2, '0')}]`
    }

    // Edit indicator
    if (message.lastEditedAt) {
      formattedMessage += ` [Edited]`
    }

    // Reactions
    if (options.includeReactions && message.reactions) {
      const reactions = Object.entries(message.reactions)
        .map(([emoji, userIds]) => `${emoji}(${userIds.length})`)
        .join(" ")
      if (reactions) {
        formattedMessage += ` [Reactions: ${reactions}]`
      }
    }

    return formattedMessage
  }

  const exportAsTxt = () => {
    const filteredMessages = getFilteredMessages()
    const content = [
      `Chat Export - Room: ${roomId}`,
      `Exported on: ${new Date().toLocaleString()}`,
      `Messages: ${filteredMessages.length}`,
      "=" .repeat(50),
      "",
      ...filteredMessages.map(formatMessageForExport),
    ].join("\n")

    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `chat-export-${roomId}-${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportAsPdf = async () => {
    // For PDF export, we'll create a simple HTML version that can be printed to PDF
    const filteredMessages = getFilteredMessages()
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Chat Export - ${roomId}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
          .message { margin-bottom: 15px; padding: 10px; border-left: 3px solid #007bff; background: #f8f9fa; }
          .timestamp { color: #666; font-size: 0.9em; }
          .sender { font-weight: bold; color: #333; }
          .content { margin-top: 5px; }
          .meta { color: #666; font-size: 0.8em; margin-top: 5px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Chat Export</h1>
          <p>Room: ${roomId}</p>
          <p>Exported: ${new Date().toLocaleString()}</p>
          <p>Messages: ${filteredMessages.length}</p>
        </div>
        ${filteredMessages.map(msg => `
          <div class="message">
            <div class="timestamp">${new Date(msg.createdAt).toLocaleString()}</div>
            <div class="sender">${options.redactSensitive ? "User" : msg.user.name}</div>
            <div class="content">${msg.text}</div>
            <div class="meta">
              ${msg.meta?.fileUrl ? `File: ${msg.meta.fileName}` : ""}
              ${msg.lastEditedAt ? " [Edited]" : ""}
              ${msg.reactions ? `Reactions: ${Object.entries(msg.reactions).map(([emoji, userIds]) => `${emoji}(${userIds.length})`).join(" ")}` : ""}
            </div>
          </div>
        `).join("")}
      </body>
      </html>
    `

    const blob = new Blob([htmlContent], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `chat-export-${roomId}-${new Date().toISOString().split('T')[0]}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      if (options.format === "txt") {
        exportAsTxt()
      } else {
        await exportAsPdf()
      }
    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setIsExporting(false)
      onClose()
    }
  }

  const filteredMessages = getFilteredMessages()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Conversation
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Export Format */}
          <div>
            <Label className="text-base font-medium mb-3 block">Export Format</Label>
            <RadioGroup
              value={options.format}
              onValueChange={(value) => setOptions(prev => ({ ...prev, format: value as "txt" | "pdf" }))}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="txt" id="txt" />
                <Label htmlFor="txt" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Text File (.txt)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="pdf" />
                <Label htmlFor="pdf" className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  HTML File (.html) - Print to PDF
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Date Range */}
          <div>
            <Label className="text-base font-medium mb-3 block">Date Range</Label>
            <RadioGroup
              value={options.dateRange}
              onValueChange={(value) => setOptions(prev => ({ ...prev, dateRange: value as any }))}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all">All messages</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="last30" id="last30" />
                <Label htmlFor="last30">Last 30 days</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom">Custom range</Label>
              </div>
            </RadioGroup>
            
            {options.dateRange === "custom" && (
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <Label htmlFor="fromDate">From</Label>
                  <Input
                    id="fromDate"
                    type="date"
                    value={options.customFrom || ""}
                    onChange={(e) => setOptions(prev => ({ ...prev, customFrom: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="toDate">To</Label>
                  <Input
                    id="toDate"
                    type="date"
                    value={options.customTo || ""}
                    onChange={(e) => setOptions(prev => ({ ...prev, customTo: e.target.value }))}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Export Options */}
          <div>
            <Label className="text-base font-medium mb-3 block flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Export Options
            </Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeTimestamps"
                  checked={options.includeTimestamps}
                  onCheckedChange={(checked) => setOptions(prev => ({ ...prev, includeTimestamps: !!checked }))}
                />
                <Label htmlFor="includeTimestamps">Include timestamps</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeReactions"
                  checked={options.includeReactions}
                  onCheckedChange={(checked) => setOptions(prev => ({ ...prev, includeReactions: !!checked }))}
                />
                <Label htmlFor="includeReactions">Include reactions</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeMedia"
                  checked={options.includeMedia}
                  onCheckedChange={(checked) => setOptions(prev => ({ ...prev, includeMedia: !!checked }))}
                />
                <Label htmlFor="includeMedia">Include media file names</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="redactSensitive"
                  checked={options.redactSensitive}
                  onCheckedChange={(checked) => setOptions(prev => ({ ...prev, redactSensitive: !!checked }))}
                />
                <Label htmlFor="redactSensitive">Redact usernames (show as "User")</Label>
              </div>
            </div>
          </div>

          {/* Preview */}
          <Card className="p-4">
            <h4 className="font-medium mb-2">Export Preview</h4>
            <div className="text-sm text-muted-foreground">
              <p>Room: {roomId}</p>
              <p>Messages to export: {filteredMessages.length}</p>
              <p>Format: {options.format.toUpperCase()}</p>
              <p>Date range: {
                options.dateRange === "all" ? "All messages" :
                options.dateRange === "last30" ? "Last 30 days" :
                "Custom range"
              }</p>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleExport} disabled={isExporting}>
              {isExporting ? "Exporting..." : "Export"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

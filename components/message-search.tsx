"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Search, X, Filter, Calendar, User, FileText, ImageIcon, Music } from "lucide-react"
import { LiveTimestamp } from "@/components/live-timestamp"
import type { Message } from "@/hooks/use-realtime-messages"

interface MessageSearchProps {
  messages: Message[]
  isOpen: boolean
  onClose: () => void
  onMessageClick?: (messageId: string) => void
}

interface SearchFilters {
  sender?: string
  dateFrom?: string
  dateTo?: string
  messageType?: "text" | "image" | "video" | "audio" | "file"
}

export function MessageSearch({ messages, isOpen, onClose, onMessageClick }: MessageSearchProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Message[]>([])
  const [filters, setFilters] = useState<SearchFilters>({})
  const [showFilters, setShowFilters] = useState(false)

  const searchMessages = () => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }

    let filteredMessages = messages

    // Apply filters
    if (filters.sender) {
      filteredMessages = filteredMessages.filter(msg => 
        msg.user.name.toLowerCase().includes(filters.sender!.toLowerCase())
      )
    }

    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom)
      filteredMessages = filteredMessages.filter(msg => 
        new Date(msg.createdAt) >= fromDate
      )
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo)
      filteredMessages = filteredMessages.filter(msg => 
        new Date(msg.createdAt) <= toDate
      )
    }

    if (filters.messageType) {
      filteredMessages = filteredMessages.filter(msg => {
        switch (filters.messageType) {
          case "image":
            return msg.meta?.fileType?.startsWith("image/")
          case "video":
            return msg.meta?.fileType?.startsWith("video/")
          case "audio":
            return msg.meta?.fileType?.startsWith("audio/") || msg.meta?.isVoiceMessage
          case "file":
            return msg.meta?.fileUrl && !msg.meta?.fileType?.startsWith("image/") && !msg.meta?.fileType?.startsWith("video/")
          case "text":
            return !msg.meta?.fileUrl
          default:
            return true
        }
      })
    }

    // Search in text content
    const query = searchQuery.toLowerCase()
    const results = filteredMessages.filter(msg => 
      msg.text.toLowerCase().includes(query) ||
      msg.user.name.toLowerCase().includes(query)
    )

    setSearchResults(results)
  }

  useEffect(() => {
    const debounceTimer = setTimeout(searchMessages, 300)
    return () => clearTimeout(debounceTimer)
  }, [searchQuery, filters, messages])

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text
    
    const regex = new RegExp(`(${query})`, 'gi')
    const parts = text.split(regex)
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 dark:bg-yellow-800 px-1 rounded">
          {part}
        </mark>
      ) : part
    )
  }

  const getMessageTypeIcon = (message: Message) => {
    if (message.meta?.fileType?.startsWith("image/")) return <ImageIcon className="h-4 w-4" />
    if (message.meta?.fileType?.startsWith("video/")) return <FileText className="h-4 w-4" />
    if (message.meta?.fileType?.startsWith("audio/") || message.meta?.isVoiceMessage) return <Music className="h-4 w-4" />
    if (message.meta?.fileUrl) return <FileText className="h-4 w-4" />
    return null
  }

  const clearFilters = () => {
    setFilters({})
  }

  const hasActiveFilters = Object.values(filters).some(value => value)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Messages
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Search Input */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages, users..."
                className="pl-10"
                autoFocus
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={hasActiveFilters ? "bg-accent text-accent-foreground" : ""}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {Object.values(filters).filter(Boolean).length}
                </Badge>
              )}
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Filters</h4>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">Sender</label>
                  <Input
                    value={filters.sender || ""}
                    onChange={(e) => setFilters(prev => ({ ...prev, sender: e.target.value }))}
                    placeholder="User name..."
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">From Date</label>
                  <Input
                    type="date"
                    value={filters.dateFrom || ""}
                    onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-1 block">To Date</label>
                  <Input
                    type="date"
                    value={filters.dateTo || ""}
                    onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Message Type</label>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { value: "text", label: "Text" },
                    { value: "image", label: "Images" },
                    { value: "video", label: "Videos" },
                    { value: "audio", label: "Audio" },
                    { value: "file", label: "Files" },
                  ].map((type) => (
                    <Button
                      key={type.value}
                      variant={filters.messageType === type.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilters(prev => ({ 
                        ...prev, 
                        messageType: prev.messageType === type.value ? undefined : type.value as any 
                      }))}
                    >
                      {type.label}
                    </Button>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {/* Search Results */}
          <div className="max-h-96 overflow-y-auto space-y-2">
            {searchResults.length === 0 && searchQuery.trim() ? (
              <div className="text-center py-8 text-muted-foreground">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No messages found</p>
                <p className="text-sm">Try different keywords or adjust filters</p>
              </div>
            ) : (
              searchResults.map((message) => (
                <Card
                  key={message._id}
                  className="p-3 cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => {
                    onMessageClick?.(message._id!)
                    onClose()
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      {getMessageTypeIcon(message)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{message.user.name}</span>
                        <LiveTimestamp 
                          timestamp={message.createdAt} 
                          className="text-xs text-muted-foreground"
                        />
                        {message.lastEditedAt && (
                          <Badge variant="outline" className="text-xs">
                            edited
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-foreground">
                        {highlightText(message.text, searchQuery)}
                      </p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          {searchResults.length > 0 && (
            <div className="text-sm text-muted-foreground text-center">
              {searchResults.length} result{searchResults.length === 1 ? "" : "s"} found
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

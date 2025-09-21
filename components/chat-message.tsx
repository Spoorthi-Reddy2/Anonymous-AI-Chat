"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormattedMessage } from "@/components/formatted-message"
import { MessageReactions } from "@/components/message-reactions"
import { FilePreview } from "@/components/file-preview"
import { MessageStatusIndicator } from "@/components/message-status-indicator"
import { MessageQuote } from "@/components/message-quote"
import { LiveTimestamp } from "@/components/live-timestamp"
import { MessageEditHistory } from "@/components/message-edit-history"
import { Pin, MoreVertical, MessageCircle, Edit3, Trash2, Reply, Smile, Check, X, Forward, MessageSquare } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { Message } from "@/hooks/use-realtime-messages"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { formatPresenceText, formatLastSeen } from "@/lib/date"
import type { PresenceUser, UserStatus } from "@/hooks/use-presence"

interface ChatMessageProps {
  message: Message & {
    isOptimistic?: boolean
    reactions?: Record<string, string[]>
    isPinned?: boolean
    replyCount?: number
    fileUrl?: string
    fileName?: string
    fileType?: string
    fileSize?: number
  }
  isOwnMessage?: boolean
  currentUserId?: string
  onReactionToggle?: (messageId: string, emoji: string, userId: string) => void
  onPinMessage?: (messageId: string) => void
  onUnpinMessage?: (messageId: string) => void
  onReplyClick?: (message: Message) => void
  onEditMessage?: (messageId: string, newText: string) => void
  onUnsendMessage?: (messageId: string) => void
  onForwardMessage?: (message: Message) => void
  onThreadReply?: (message: Message) => void
  presenceUser?: PresenceUser
  lastActiveInThread?: Date
}

export function ChatMessage({
  message,
  isOwnMessage = false,
  currentUserId,
  onReactionToggle,
  onPinMessage,
  onUnpinMessage,
  onReplyClick,
  onEditMessage,
  onUnsendMessage,
  onForwardMessage,
  onThreadReply,
  presenceUser,
  lastActiveInThread,
}: ChatMessageProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(message.text || "")
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  // Remove the old timeString since we'll use LiveTimestamp

  const isAI = message.user.id === "ai"
  const canPin = !message.isOptimistic && message._id && (onPinMessage || onUnpinMessage)
  const canReply = !message.isOptimistic && message._id && onReplyClick
  const canEdit = !message.isOptimistic && message._id && onEditMessage && isOwnMessage
  const canUnsend = !message.isOptimistic && message._id && onUnsendMessage && isOwnMessage

  const handlePinToggle = () => {
    if (!message._id) return

    if (message.isPinned && onUnpinMessage) {
      onUnpinMessage(message._id)
    } else if (!message.isPinned && onPinMessage) {
      onPinMessage(message._id)
    }
  }

  const handleReplyClick = () => {
    if (onReplyClick && message._id) {
      onReplyClick(message as Message)
    }
  }

  const handleEditClick = () => {
    setIsEditing(true)
    setEditText(message.text || "")
  }

  const handleEditSave = async () => {
    if (onEditMessage && message._id && editText.trim() !== message.text) {
      try {
        const response = await fetch(`/api/messages/${message._id}/edit`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            text: editText.trim(), 
            userId: message.user.id 
          }),
        })

        if (response.ok) {
          onEditMessage(message._id, editText.trim())
        }
      } catch (error) {
        console.error("Failed to edit message:", error)
      }
    }
    setIsEditing(false)
  }

  const handleEditCancel = () => {
    setIsEditing(false)
    setEditText(message.text || "")
  }

  const handleUnsendClick = () => {
    if (onUnsendMessage && message._id) {
      onUnsendMessage(message._id)
    }
  }

  const handleEmojiReaction = (emoji: string) => {
    if (onReactionToggle && message._id && currentUserId) {
      onReactionToggle(message._id, emoji, currentUserId)
    }
    setShowEmojiPicker(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleEditSave()
    } else if (e.key === "Escape") {
      handleEditCancel()
    }
  }

  const handleForwardClick = () => {
    if (onForwardMessage && message._id) {
      onForwardMessage(message as Message)
    }
  }

  const handleThreadReplyClick = () => {
    if (onThreadReply && message._id) {
      onThreadReply(message as Message)
    }
  }

  if (isAI) {
    return (
      <div className="flex justify-start mb-4 group">
        <div className="max-w-[80%]">
          <Card className={`p-3 bg-primary text-primary-foreground transition-all duration-200 hover:shadow-md ${message.isPinned ? "ring-2 ring-accent" : ""}`}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <span className="text-xs">🤖</span>
                </div>
                <span className="text-xs font-medium opacity-90">{message.user.name}</span>
                <LiveTimestamp 
                  timestamp={message.createdAt} 
                  className="text-xs opacity-70"
                />
                {message.isPinned && <Pin className="h-3 w-3 opacity-70" />}
              </div>
              {(canPin || canReply) && (
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-primary-foreground/20">
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {canReply && (
                        <DropdownMenuItem onClick={handleReplyClick}>
                          <Reply className="h-4 w-4 mr-2" />
                          Reply
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={handleThreadReplyClick}>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Reply in Thread
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleForwardClick}>
                        <Forward className="h-4 w-4 mr-2" />
                        Forward
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
                        <Smile className="h-4 w-4 mr-2" />
                        Emoji Reactions
                      </DropdownMenuItem>
                      {canPin && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={handlePinToggle}>
                            <Pin className="h-4 w-4 mr-2" />
                            {message.isPinned ? "Unpin Message" : "Pin Message"}
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
            <FormattedMessage text={message.text} className="text-sm" />
            {message.fileUrl && message.fileName && message.fileType && message.fileSize && (
              <div className="mt-2">
                <FilePreview
                  url={message.fileUrl}
                  fileName={message.fileName}
                  fileType={message.fileType}
                  fileSize={message.fileSize}
                />
              </div>
            )}
            {message.replyCount && message.replyCount > 0 && (
              <div className="mt-2 pt-2 border-t border-primary-foreground/20">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReplyClick}
                  className="h-6 text-xs opacity-70 hover:opacity-100 p-1"
                >
                  <MessageCircle className="h-3 w-3 mr-1" />
                  {message.replyCount} {message.replyCount === 1 ? "reply" : "replies"}
                </Button>
              </div>
            )}
          </Card>
          {onReactionToggle && message._id && (
            <MessageReactions
              messageId={message._id}
              reactions={message.reactions}
              currentUserId={currentUserId}
              onReactionToggle={onReactionToggle}
            />
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={`flex mb-4 group ${isOwnMessage ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[80%]">
        <Card
          className={`p-3 transition-all duration-200 hover:shadow-md ${isOwnMessage ? "bg-accent text-accent-foreground" : "bg-card text-card-foreground"} ${
            message.isOptimistic ? "opacity-70 border-dashed" : ""
          } ${message.isPinned ? "ring-2 ring-accent" : ""}`}
        >
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <HoverCard>
                <HoverCardTrigger asChild>
                  {message.user.avatar ? (
                    <img
                      src={message.user.avatar || "/placeholder.svg"}
                      alt={`${message.user.name}'s avatar`}
                      className="h-6 w-6 rounded-full"
                    />
                  ) : (
                    <div
                      className="h-6 w-6 rounded-full"
                      style={{ backgroundColor: message.user.color || (isOwnMessage ? "currentColor" : "#6b7280") }}
                    />
                  )}
                </HoverCardTrigger>
                <HoverCardContent side="top" align="start" className="w-64">
                  <div className="space-y-1">
                    <div className="text-sm font-medium">{message.user.name}</div>
                    {lastActiveInThread && (
                      <div className="text-xs text-muted-foreground">Active in this thread {formatLastSeen(lastActiveInThread)}</div>
                    )}
                    {presenceUser && (
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${
                            presenceUser.status === "online"
                              ? "bg-green-500"
                              : presenceUser.status === "away"
                              ? "bg-yellow-500"
                              : presenceUser.status === "busy"
                              ? "bg-red-500"
                              : "bg-gray-400"
                          }`}
                        />
                        <span>{formatPresenceText(presenceUser)}</span>
                      </div>
                    )}
                  </div>
                </HoverCardContent>
              </HoverCard>
              <span className="text-xs font-medium">{message.user.name}</span>
              {message.isOptimistic && <span className="text-xs text-muted-foreground">sending...</span>}
              <LiveTimestamp 
                timestamp={message.createdAt} 
                className="text-xs opacity-70"
              />
              {message.isPinned && <Pin className="h-3 w-3 opacity-70" />}
              <MessageStatusIndicator
                status={message.status}
                seenBy={message.seenBy}
                isOwnMessage={isOwnMessage}
                className="ml-1"
              />
            </div>
            {(canPin || canReply || canEdit || canUnsend) && (
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-accent/50">
                      <MoreVertical className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    {canReply && (
                      <DropdownMenuItem onClick={handleReplyClick}>
                        <Reply className="h-4 w-4 mr-2" />
                        Reply
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={handleThreadReplyClick}>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Reply in Thread
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleForwardClick}>
                      <Forward className="h-4 w-4 mr-2" />
                      Forward
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
                      <Smile className="h-4 w-4 mr-2" />
                      Emoji Reactions
                    </DropdownMenuItem>
                    {canEdit && (
                      <DropdownMenuItem onClick={handleEditClick}>
                        <Edit3 className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                    )}
                    {canUnsend && (
                      <DropdownMenuItem onClick={handleUnsendClick} variant="destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Unsend
                      </DropdownMenuItem>
                    )}
                    {canPin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handlePinToggle}>
                          <Pin className="h-4 w-4 mr-2" />
                          {message.isPinned ? "Unpin Message" : "Pin Message"}
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
          
          {isEditing ? (
            <div className="space-y-2">
              <Input
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={handleKeyDown}
                className="text-sm"
                autoFocus
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleEditSave} className="h-6 px-2">
                  <Check className="h-3 w-3 mr-1" />
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={handleEditCancel} className="h-6 px-2">
                  <X className="h-3 w-3 mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              {message.replyTo && (
                <MessageQuote 
                  quotedMessage={message as Message} 
                  className="mb-2"
                />
              )}
              {message.isForwarded && (
                <div className="text-xs text-muted-foreground mb-2">
                  Forwarded from {message.originalSender}
                </div>
              )}
              {message.text && <FormattedMessage text={message.text} className="text-sm" />}
              {message.lastEditedAt && (
                <MessageEditHistory message={message} className="mt-1" />
              )}
              {message.fileUrl && message.fileName && message.fileType && message.fileSize && (
                <div className={message.text ? "mt-2" : ""}>
                  <FilePreview
                    url={message.fileUrl}
                    fileName={message.fileName}
                    fileType={message.fileType}
                    fileSize={message.fileSize}
                    duration={message.meta?.duration}
                    isVoiceMessage={message.meta?.isVoiceMessage}
                  />
                </div>
              )}
              {message.replyCount && message.replyCount > 0 && (
                <div className="mt-2 pt-2 border-t border-border/50">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleReplyClick}
                    className="h-6 text-xs text-muted-foreground hover:text-foreground p-1"
                  >
                    <MessageCircle className="h-3 w-3 mr-1" />
                    {message.replyCount} {message.replyCount === 1 ? "reply" : "replies"}
                  </Button>
                </div>
              )}
            </>
          )}
        </Card>
        
        {showEmojiPicker && (
          <div className="mt-2">
            <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
              <PopoverTrigger asChild>
                <div />
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <div className="grid grid-cols-6 gap-1 p-2">
                  {["👍", "👎", "❤️", "😂", "😮", "😢", "😡", "🎉", "🔥", "💯", "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "🙃", "👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤏", "✌️", "🤞", "🤟"].map((emoji) => (
                    <Button
                      key={emoji}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-lg hover:bg-accent transition-colors"
                      onClick={() => handleEmojiReaction(emoji)}
                    >
                      {emoji}
                    </Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}
        
        {onReactionToggle && message._id && !message.isOptimistic && (
          <MessageReactions
            messageId={message._id}
            reactions={message.reactions}
            currentUserId={currentUserId}
            onReactionToggle={onReactionToggle}
          />
        )}
      </div>
    </div>
  )
}

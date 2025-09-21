"use client"

import { useState, useEffect } from "react"
import { X, MessageCircle, Send, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { ChatMessage } from "@/components/chat-message"
import { useAnonymousUser } from "@/hooks/use-anonymous-user"
import type { Message } from "@/hooks/use-realtime-messages"
import { usePresence } from "@/hooks/use-presence"
import { PresenceIndicator } from "@/components/presence-indicator"
import { formatPresenceText } from "@/lib/date"
import { ThreadParticipantsSidebar, type ThreadParticipant } from "@/components/thread-participants-sidebar"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { recordThreadActivity, getUserThreadActivity } from "@/lib/thread-activity"

interface ThreadViewProps {
  parentMessage: Message
  roomId: string
  onClose: () => void
  currentUserId?: string
  onReactionToggle?: (messageId: string, emoji: string, userId: string) => void
}

export function ThreadView({ parentMessage, roomId, onClose, currentUserId, onReactionToggle }: ThreadViewProps) {
  const { user } = useAnonymousUser()
  const [replies, setReplies] = useState<Message[]>([])
  const [replyText, setReplyText] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const { onlineUsers: presenceUsers } = usePresence(roomId, user)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    fetchReplies()
  }, [parentMessage._id])

  const fetchReplies = async () => {
    try {
      const response = await fetch(`/api/messages/${parentMessage._id}/replies`)
      if (response.ok) {
        const data = await response.json()
        setReplies(data)
      }
    } catch (error) {
      console.error("Error fetching replies:", error)
    } finally {
      setLoading(false)
    }
  }

  const threadId = parentMessage._id as string

  const participantIds = new Set<string>([
    parentMessage.user.id,
    ...replies.map((r) => r.user.id),
  ])
  const presenceParticipants: ThreadParticipant[] = Array.from(participantIds)
    .map((id) => {
      const p = presenceUsers.find((u) => u.id === id)
      if (!p) {
        return undefined
      }
      return {
        ...p,
        isThreadStarter: id === parentMessage.user.id,
        lastActiveInThread: getUserThreadActivity(id, threadId) || undefined,
      } as ThreadParticipant
    })
    .filter(Boolean) as ThreadParticipant[]

  const visibleAvatars = presenceParticipants.slice(0, 5)
  const overflow = Math.max(presenceParticipants.length - visibleAvatars.length, 0)

  const handleTypingStart = () => {
    if (user?.id && threadId) recordThreadActivity(user.id, threadId)
  }

  useEffect(() => {
    if (!replyText) return
    const t = setTimeout(() => handleTypingStart(), 500)
    return () => clearTimeout(t)
  }, [replyText])

  const handleSendReply = async () => {
    if (!replyText.trim() || sending) return

    setSending(true)
    try {
      const response = await fetch(`/api/messages/${parentMessage._id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId,
          user,
          text: replyText.trim(),
        }),
      })

      if (response.ok) {
        const newReply = await response.json()
        setReplies((prev) => [...prev, newReply])
        setReplyText("")
      }
    } catch (error) {
      console.error("Error sending reply:", error)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            <h3 className="font-semibold">Thread</h3>
            <span className="text-sm text-muted-foreground">
              {replies.length} {replies.length === 1 ? "reply" : "replies"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="gap-1 hidden sm:inline-flex" onClick={() => setIsSidebarOpen((v) => !v)}>
              <Users className="h-4 w-4" />
              Participants{presenceParticipants.length ? ` (${presenceParticipants.length})` : ""}
            </Button>
            {/* Compact participants presence */}
            <div className="hidden sm:block">
              <PresenceIndicator users={presenceUsers} threadId={threadId} />
            </div>
            {/* Header avatars row, clickable to open sidebar on all screens */}
            <button className="flex items-center -space-x-1" onClick={() => setIsSidebarOpen(true)}>
              {visibleAvatars.map((u) => (
                <div key={u.id} className="relative">
                  <Avatar className="h-4 w-4 border-2 border-background">
                    <AvatarImage src={u.avatar || "/placeholder.svg"} />
                    <AvatarFallback className="text-[10px]">{u.name.slice(0, 1).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className={`absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full border border-background ${
                    u.status === "online" ? "bg-green-500" : u.status === "away" ? "bg-yellow-500" : u.status === "busy" ? "bg-red-500" : "bg-gray-400"
                  }`} />
                  {u.lastActiveInThread && Date.now() - u.lastActiveInThread.getTime() < 60 * 1000 && (
                    <span className="absolute -top-1 -left-1 text-[9px] px-1 rounded-full bg-accent/20 text-accent-foreground">
                      just now
                    </span>
                  )}
                </div>
              ))}
              {overflow > 0 && (
                <span className="ml-1 text-xs text-muted-foreground">+{overflow}</span>
              )}
            </button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="flex-1 min-w-0 flex flex-col">
            {/* Parent Message */}
            <div className="p-4 border-b bg-muted/30">
              <ChatMessage
                message={parentMessage}
                isOwnMessage={parentMessage.user.id === currentUserId}
                currentUserId={currentUserId}
                onReactionToggle={onReactionToggle}
                presenceUser={presenceUsers.find((u) => u.id === parentMessage.user.id)}
                lastActiveInThread={getUserThreadActivity(parentMessage.user.id, threadId) || undefined}
              />
            </div>

            {/* Replies */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                </div>
              ) : replies.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No replies yet. Start the conversation!</p>
                </div>
              ) : (
                replies.map((reply) => (
                  <ChatMessage
                    key={reply._id}
                    message={reply}
                    isOwnMessage={reply.user.id === currentUserId}
                    currentUserId={currentUserId}
                    onReactionToggle={onReactionToggle}
                    presenceUser={presenceUsers.find((u) => u.id === reply.user.id)}
                    lastActiveInThread={getUserThreadActivity(reply.user.id, threadId) || undefined}
                  />
                ))
              )}
            </div>
          </div>
          {/* Desktop sidebar */}
          <div className="hidden md:block">
            {isSidebarOpen && (
              <ThreadParticipantsSidebar participants={presenceParticipants} onClose={() => setIsSidebarOpen(false)} />
            )}
          </div>
        </div>

        {/* Reply Input */}
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Textarea
              placeholder="Write a reply..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  if (user?.id && threadId) recordThreadActivity(user.id, threadId)
                  handleSendReply()
                }
              }}
              className="flex-1 min-h-[60px] resize-none"
              onFocus={handleTypingStart}
            />
            <Button onClick={() => {
              if (user?.id && threadId) recordThreadActivity(user.id, threadId)
              handleSendReply()
            }} disabled={!replyText.trim() || sending} size="sm">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
      {/* Mobile slide-over sheet */}
      <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
        <SheetContent side="right">
          <ThreadParticipantsSidebar participants={presenceParticipants} onClose={() => setIsSidebarOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  )
}

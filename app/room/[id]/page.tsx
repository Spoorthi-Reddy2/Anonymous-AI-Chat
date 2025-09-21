"use client"

import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import { ChatMessage } from "@/components/chat-message"
import { ChatInput } from "@/components/chat-input"
import { RoomHeader } from "@/components/room-header"
import { AIThinkingIndicator } from "@/components/ai-thinking-indicator"
import { RoomAccessGuard } from "@/components/room-access-guard"
import { LoadingSpinner } from "@/components/loading-spinner"
import { PinnedMessages } from "@/components/pinned-messages"
import { ThreadView } from "@/components/thread-view"
import { useRealtimeMessages } from "@/hooks/use-realtime-messages"
import { useAnonymousUser } from "@/hooks/use-anonymous-user"
import { useAIChat, type AIProvider } from "@/hooks/use-ai-chat"
import { useOptimisticMessages } from "@/hooks/use-optimistic-messages"
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll"
import type { Message } from "@/hooks/use-realtime-messages"
import { usePresence } from "@/hooks/use-presence"
import { useTypingIndicator } from "@/hooks/use-typing-indicator"
import { useMessageStatus } from "@/hooks/use-message-status"
import { TypingIndicator } from "@/components/typing-indicator"
import { ThreadReply } from "@/components/thread-reply"
import { MessageForwardModal } from "@/components/message-forward-modal"
import { MessageSearch } from "@/components/message-search"
import { ConversationExport } from "@/components/conversation-export"

export default function RoomPage() {
  const params = useParams()
  const roomId = params.id as string
  const { user, updateUserName } = useAnonymousUser()
  const { messages, publishMessage, loadMessages, isConnected, hasNextPage, isFetchingNextPage, loadOlderMessages } =
    useRealtimeMessages(roomId)
  const { askAI, isLoading: aiLoading } = useAIChat()
  const [aiThinking, setAiThinking] = useState<AIProvider | null>(null)
  const [pinnedMessageIds, setPinnedMessageIds] = useState<Set<string>>(new Set())
  const [threadMessage, setThreadMessage] = useState<Message | null>(null)
  const [forwardMessage, setForwardMessage] = useState<Message | null>(null)
  const [showThreadReply, setShowThreadReply] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showExport, setShowExport] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { onlineUsers: presenceUsers } = usePresence(roomId, user)
  const { typingUsers } = useTypingIndicator(roomId, user?.id || "")
  const { markMessageAsSeen, markAllMessagesAsSeen } = useMessageStatus(roomId, user?.id || "")

  const { optimisticMessages, addOptimisticMessage, removeOptimisticMessage } = useOptimisticMessages()

  const { loadMoreRef } = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage: loadOlderMessages,
  })

  const allMessages = [...messages, ...optimisticMessages]
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map((message) => ({
      ...message,
      isPinned: message._id ? pinnedMessageIds.has(message._id) : false,
    }))

  useEffect(() => {
    loadMessages()
    fetchPinnedMessages()
  }, [loadMessages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [allMessages, aiThinking])

  // Mark messages as seen when user scrolls to bottom
  useEffect(() => {
    const messageIds = allMessages
      .filter(msg => msg.user.id !== user?.id && msg._id && msg.status !== "seen")
      .map(msg => msg._id!)
    
    if (messageIds.length > 0) {
      markAllMessagesAsSeen(messageIds)
    }
  }, [allMessages, user?.id, markAllMessagesAsSeen])

  const fetchPinnedMessages = async () => {
    try {
      const response = await fetch(`/api/rooms/${roomId}/pinned`)
      if (response.ok) {
        const pinnedMessages = await response.json()
        const pinnedIds = new Set(pinnedMessages.map((p: any) => p.messageId))
        setPinnedMessageIds(pinnedIds)
      }
    } catch (error) {
      console.error("Failed to fetch pinned messages:", error)
    }
  }

  const handleSendMessage = async (text: string) => {
    if (!user) return

    const messageData = {
      roomId,
      text,
      user,
      meta: {},
      createdAt: new Date().toISOString(),
    }

    const tempId = addOptimisticMessage(messageData)

    try {
      await publishMessage(messageData)
      removeOptimisticMessage(tempId)
    } catch (error) {
      console.error("Failed to send message:", error)
      removeOptimisticMessage(tempId)
    }
  }

  const handleFileUploaded = async (fileData: {
    url: string
    fileName: string
    fileSize: number
    fileType: string
  }) => {
    if (!user) return

    const messageData = {
      roomId,
      text: `📎 ${fileData.fileName}`,
      user,
      meta: {
        fileUrl: fileData.url,
        fileName: fileData.fileName,
        fileType: fileData.fileType,
        fileSize: fileData.fileSize,
      },
      createdAt: new Date().toISOString(),
    }

    const tempId = addOptimisticMessage(messageData)

    try {
      await publishMessage(messageData)
      removeOptimisticMessage(tempId)
    } catch (error) {
      console.error("Failed to send file message:", error)
      removeOptimisticMessage(tempId)
    }
  }

  const handleVoiceRecorded = async (audioData: {
    url: string
    fileName: string
    fileSize: number
    fileType: string
    duration: number
  }) => {
    if (!user) return

    const messageData = {
      roomId,
      text: `🎤 Voice message (${Math.floor(audioData.duration / 60)}:${(audioData.duration % 60).toString().padStart(2, '0')})`,
      user,
      meta: {
        fileUrl: audioData.url,
        fileName: audioData.fileName,
        fileType: audioData.fileType,
        fileSize: audioData.fileSize,
        duration: audioData.duration,
        isVoiceMessage: true,
      },
      createdAt: new Date().toISOString(),
    }

    const tempId = addOptimisticMessage(messageData)

    try {
      await publishMessage(messageData)
      removeOptimisticMessage(tempId)
    } catch (error) {
      console.error("Failed to send voice message:", error)
      removeOptimisticMessage(tempId)
    }
  }

  const handleAIQuery = async (query: string, provider: AIProvider, personality: string) => {
    if (!user) return

    try {
      setAiThinking(provider)
      const response = await askAI(query, provider, personality)

      if (response) {
        await publishMessage({
          roomId,
          text: response.reply,
          user: {
            id: "ai",
            name: provider === "gemini" ? "Gemini AI" : "Perplexity AI",
          },
          meta: { provider, personality, originalQuery: query },
        })
      }
    } catch (error) {
      console.error("Failed to get AI response:", error)
      await publishMessage({
        roomId,
        text: "Sorry, I couldn't process your request right now. Please try again.",
        user: {
          id: "ai",
          name: "AI Assistant",
        },
        meta: { error: true },
      })
    } finally {
      setAiThinking(null)
    }
  }

  const handleReactionToggle = async (messageId: string, emoji: string, userId: string) => {
    try {
      const response = await fetch(`/api/messages/${messageId}/reactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emoji, userId }),
      })

      if (response.ok) {
        loadMessages()
      }
    } catch (error) {
      console.error("Failed to toggle reaction:", error)
    }
  }

  const handlePinMessage = async (messageId: string) => {
    if (!user) return

    try {
      const response = await fetch(`/api/messages/${messageId}/pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, userId: user.id }),
      })

      if (response.ok) {
        setPinnedMessageIds((prev) => new Set([...prev, messageId]))
      }
    } catch (error) {
      console.error("Failed to pin message:", error)
    }
  }

  const handleUnpinMessage = async (messageId: string) => {
    try {
      const response = await fetch(`/api/messages/${messageId}/pin?roomId=${roomId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setPinnedMessageIds((prev) => {
          const newSet = new Set(prev)
          newSet.delete(messageId)
          return newSet
        })
      }
    } catch (error) {
      console.error("Failed to unpin message:", error)
    }
  }

  const handleReplyClick = (message: Message) => {
    setThreadMessage(message)
  }

  const handleCloseThread = () => {
    setThreadMessage(null)
  }

  const handleForwardMessage = async (message: Message) => {
    setForwardMessage(message)
  }

  const handleForwardToRoom = async (targetRoomId: string) => {
    if (!forwardMessage || !user) return

    try {
      const response = await fetch(`/api/messages/${forwardMessage._id}/forward`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRoomId, user }),
      })

      if (response.ok) {
        // Optionally navigate to the target room or show success message
        console.log("Message forwarded successfully")
      }
    } catch (error) {
      console.error("Failed to forward message:", error)
    }
  }

  const handleThreadReply = async (message: Message) => {
    setThreadMessage(message)
    setShowThreadReply(true)
  }

  const handleSendThreadReply = async (text: string) => {
    if (!threadMessage || !user) return

    try {
      const response = await fetch(`/api/messages/${threadMessage._id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, user, roomId }),
      })

      if (response.ok) {
        // Refresh messages to show the new reply
        loadMessages()
      }
    } catch (error) {
      console.error("Failed to send thread reply:", error)
    }
  }

  const handleCloseThreadReply = () => {
    setShowThreadReply(false)
    setThreadMessage(null)
  }

  const roomContent = (
    <div className="flex flex-col h-screen bg-background">
      <RoomHeader 
        roomId={roomId} 
        user={user} 
        onUpdateUserName={updateUserName} 
        isConnected={isConnected}
        onSearchClick={() => setShowSearch(true)}
        onExportClick={() => setShowExport(true)}
      />

      <PinnedMessages roomId={roomId} currentUserId={user?.id} onUnpinMessage={handleUnpinMessage} />

      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {hasNextPage && <div ref={loadMoreRef}>{isFetchingNextPage && <LoadingSpinner />}</div>}

        {allMessages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-2">Welcome to #{roomId.replace(/-/g, " ")}</div>
            <div className="text-sm text-muted-foreground">Start the conversation or ask an AI assistant!</div>
          </div>
        )}
        {allMessages.map((message, index) => (
          <ChatMessage
            key={`${message._id || index}`}
            message={{
              ...message,
              fileUrl: message.meta?.fileUrl,
              fileName: message.meta?.fileName,
              fileType: message.meta?.fileType,
              fileSize: message.meta?.fileSize,
            }}
            isOwnMessage={message.user.id === user?.id}
            currentUserId={user?.id}
            onReactionToggle={handleReactionToggle}
            onPinMessage={handlePinMessage}
            onUnpinMessage={handleUnpinMessage}
            onReplyClick={handleReplyClick}
            onForwardMessage={handleForwardMessage}
            onThreadReply={handleThreadReply}
            presenceUser={presenceUsers.find((u) => u.id === message.user.id)}
          />
        ))}
        {aiThinking && <AIThinkingIndicator provider={aiThinking} />}
        <TypingIndicator typingUsers={typingUsers} className="px-4 py-2" />
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t">
        <ChatInput
          onSendMessage={handleSendMessage}
          onSendAIQuery={handleAIQuery}
          onFileUploaded={handleFileUploaded}
          onVoiceRecorded={handleVoiceRecorded}
          roomId={roomId}
          disabled={!user || !isConnected}
          aiLoading={aiLoading}
        />
      </div>

      {showThreadReply && threadMessage && (
        <ThreadReply
          parentMessage={threadMessage}
          onSendReply={handleSendThreadReply}
          onClose={handleCloseThreadReply}
          disabled={!user || !isConnected}
        />
      )}

      {threadMessage && !showThreadReply && (
        <ThreadView
          parentMessage={threadMessage}
          roomId={roomId}
          onClose={handleCloseThread}
          currentUserId={user?.id}
          onReactionToggle={handleReactionToggle}
        />
      )}

      <MessageForwardModal
        message={forwardMessage}
        isOpen={!!forwardMessage}
        onClose={() => setForwardMessage(null)}
        onForward={handleForwardToRoom}
        disabled={!user || !isConnected}
      />

      <MessageSearch
        messages={allMessages}
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
        onMessageClick={(messageId) => {
          // Scroll to message
          const element = document.querySelector(`[data-message-id="${messageId}"]`)
          element?.scrollIntoView({ behavior: "smooth" })
        }}
      />

      <ConversationExport
        messages={allMessages}
        roomId={roomId}
        isOpen={showExport}
        onClose={() => setShowExport(false)}
      />
    </div>
  )

  return <RoomAccessGuard roomId={roomId}>{roomContent}</RoomAccessGuard>
}

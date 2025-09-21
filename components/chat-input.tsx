"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { AIProviderSelector } from "@/components/ai-provider-selector"
import { AIPersonalitySelector } from "@/components/ai-personality-selector"
import { FormattingHelp } from "@/components/formatting-help"
import { FileUpload } from "@/components/file-upload"
import { VoiceRecorder } from "@/components/voice-recorder"
import { GifPicker } from "@/components/gif-picker"
import { useTypingIndicator } from "@/hooks/use-typing-indicator"
import { useAnonymousUser } from "@/hooks/use-anonymous-user"
import { Send, Bot, Mic, ImageIcon } from "lucide-react"
import type { AIProvider } from "@/hooks/use-ai-chat"

interface ChatInputProps {
  onSendMessage: (text: string) => void
  onSendAIQuery: (query: string, provider: AIProvider, personality: string) => void
  onFileUploaded: (fileData: {
    url: string
    fileName: string
    fileSize: number
    fileType: string
  }) => void
  onVoiceRecorded?: (audioData: {
    url: string
    fileName: string
    fileSize: number
    fileType: string
    duration: number
  }) => void
  roomId: string
  disabled?: boolean
  aiLoading?: boolean
}

export function ChatInput({
  onSendMessage,
  onSendAIQuery,
  onFileUploaded,
  onVoiceRecorded,
  roomId,
  disabled = false,
  aiLoading = false,
}: ChatInputProps) {
  const [text, setText] = useState("")
  const [aiProvider, setAIProvider] = useState<AIProvider>("gemini")
  const [aiPersonality, setAIPersonality] = useState("helpful")
  const [showAIOptions, setShowAIOptions] = useState(false)
  const [showGifPicker, setShowGifPicker] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { user } = useAnonymousUser()

  const { handleTyping, stopTyping } = useTypingIndicator(roomId, user?.id || "")

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || disabled) return

    stopTyping()
    onSendMessage(text.trim())
    setText("")
    setShowAIOptions(false)
  }

  const handleAIQuery = () => {
    if (!text.trim() || aiLoading) return

    stopTyping()
    onSendAIQuery(text.trim(), aiProvider, aiPersonality)
    setText("")
    setShowAIOptions(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newText = e.target.value
    setText(newText)

    if (newText.trim() && user?.name) {
      handleTyping(user.name)
    } else if (!newText.trim()) {
      stopTyping()
    }
  }

  const handleGifSelected = (gifUrl: string, gifTitle: string) => {
    onSendMessage(`![${gifTitle}](${gifUrl})`)
    setShowGifPicker(false)
  }

  const handleVoiceRecorded = (audioData: {
    url: string
    fileName: string
    fileSize: number
    fileType: string
    duration: number
  }) => {
    if (onVoiceRecorded) {
      onVoiceRecorded(audioData)
    }
  }

  return (
    <Card className="p-4 bg-card border-t">
      {showAIOptions && (
        <div className="mb-3 p-3 bg-muted rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-muted-foreground">Ask AI Assistant</span>
            <AIProviderSelector value={aiProvider} onValueChange={setAIProvider} disabled={aiLoading} />
          </div>
          <div className="mb-3">
            <label className="text-xs text-muted-foreground mb-2 block">AI Personality:</label>
            <AIPersonalitySelector value={aiPersonality} onValueChange={setAIPersonality} disabled={aiLoading} />
          </div>
          <Button onClick={handleAIQuery} disabled={!text.trim() || aiLoading} size="sm" className="w-full">
            <Bot className="h-4 w-4 mr-2" />
            {aiLoading ? "Thinking..." : `Ask ${aiProvider === "gemini" ? "Gemini" : "Perplexity"}`}
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          ref={inputRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (supports **bold**, *italic*, `code`)"
          disabled={disabled}
          className="flex-1"
        />
        <VoiceRecorder onVoiceRecorded={handleVoiceRecorded} disabled={disabled} />
        <FileUpload onFileUploaded={onFileUploaded} disabled={disabled} />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setShowGifPicker(true)}
          disabled={disabled}
          className="h-8 w-8 p-0"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>
        <FormattingHelp />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setShowAIOptions(!showAIOptions)}
          disabled={disabled}
          className={showAIOptions ? "bg-accent text-accent-foreground" : ""}
        >
          <Bot className="h-4 w-4" />
        </Button>
        <Button type="submit" disabled={!text.trim() || disabled} size="icon">
          <Send className="h-4 w-4" />
        </Button>
      </form>

      <GifPicker
        isOpen={showGifPicker}
        onClose={() => setShowGifPicker(false)}
        onGifSelected={handleGifSelected}
      />
    </Card>
  )
}

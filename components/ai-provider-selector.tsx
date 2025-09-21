"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { AIProvider } from "@/hooks/use-ai-chat"

interface AIProviderSelectorProps {
  value: AIProvider
  onValueChange: (value: AIProvider) => void
  disabled?: boolean
}

export function AIProviderSelector({ value, onValueChange, disabled }: AIProviderSelectorProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="gemini">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-blue-500" />
            Gemini
          </div>
        </SelectItem>
        <SelectItem value="perplexity">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-purple-500" />
            Perplexity
          </div>
        </SelectItem>
      </SelectContent>
    </Select>
  )
}

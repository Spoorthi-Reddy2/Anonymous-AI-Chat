"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AI_PERSONALITIES } from "@/lib/ai-personalities"

interface AIPersonalitySelectorProps {
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
}

export function AIPersonalitySelector({ value, onValueChange, disabled }: AIPersonalitySelectorProps) {
  const selectedPersonality = AI_PERSONALITIES.find((p) => p.id === value) || AI_PERSONALITIES[0]

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger className="w-48">
        <SelectValue>
          <div className="flex items-center gap-2">
            <span>{selectedPersonality.icon}</span>
            <span className="text-sm">{selectedPersonality.name}</span>
          </div>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {AI_PERSONALITIES.map((personality) => (
          <SelectItem key={personality.id} value={personality.id}>
            <div className="flex items-center gap-3 py-1">
              <span className="text-lg">{personality.icon}</span>
              <div className="flex flex-col">
                <span className="font-medium">{personality.name}</span>
                <span className="text-xs text-muted-foreground">{personality.description}</span>
              </div>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

import { Card } from "@/components/ui/card"
import type { AIProvider } from "@/hooks/use-ai-chat"

interface AIMessageProps {
  text: string
  provider: AIProvider
  timestamp: Date | string
}

export function AIMessage({ text, provider, timestamp }: AIMessageProps) {
  const providerConfig = {
    gemini: {
      name: "Gemini",
      color: "bg-blue-500",
      textColor: "text-blue-600",
    },
    perplexity: {
      name: "Perplexity",
      color: "bg-purple-500",
      textColor: "text-purple-600",
    },
  }

  const config = providerConfig[provider]
  const timeString = new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <Card className="p-4 bg-muted/50">
      <div className="flex items-center gap-2 mb-2">
        <div className={`h-2 w-2 rounded-full ${config.color}`} />
        <span className={`text-sm font-medium ${config.textColor}`}>{config.name} AI</span>
        <span className="text-xs text-muted-foreground ml-auto">{timeString}</span>
      </div>
      <div className="text-sm leading-relaxed whitespace-pre-wrap">{text}</div>
    </Card>
  )
}

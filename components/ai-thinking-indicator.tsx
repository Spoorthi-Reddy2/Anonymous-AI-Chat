import { Card } from "@/components/ui/card"
import type { AIProvider } from "@/hooks/use-ai-chat"

interface AIThinkingIndicatorProps {
  provider: AIProvider
}

export function AIThinkingIndicator({ provider }: AIThinkingIndicatorProps) {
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

  return (
    <Card className="p-4 bg-muted/30 border-dashed">
      <div className="flex items-center gap-2 mb-2">
        <div className={`h-2 w-2 rounded-full ${config.color} animate-pulse`} />
        <span className={`text-sm font-medium ${config.textColor}`}>{config.name} AI</span>
      </div>
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <span>Thinking</span>
        <div className="flex gap-1">
          <div className="h-1 w-1 rounded-full bg-current animate-bounce [animation-delay:-0.3s]" />
          <div className="h-1 w-1 rounded-full bg-current animate-bounce [animation-delay:-0.15s]" />
          <div className="h-1 w-1 rounded-full bg-current animate-bounce" />
        </div>
      </div>
    </Card>
  )
}

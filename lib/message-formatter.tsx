// Message formatting utilities for markdown-like syntax
export function formatMessage(text: string): string {
  let formatted = text

  // Bold text: **text** or __text__
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
  formatted = formatted.replace(/__(.*?)__/g, "<strong>$1</strong>")

  // Italic text: *text* or _text_
  formatted = formatted.replace(/\*(.*?)\*/g, "<em>$1</em>")
  formatted = formatted.replace(/_(.*?)_/g, "<em>$1</em>")

  // Code: `code`
  formatted = formatted.replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm font-mono">$1</code>')

  // Links: [text](url)
  formatted = formatted.replace(
    /\[([^\]]+)\]$$([^)]+)$$/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary underline hover:no-underline">$1</a>',
  )

  // Auto-link URLs
  const urlRegex = /(https?:\/\/[^\s]+)/g
  formatted = formatted.replace(
    urlRegex,
    '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-primary underline hover:no-underline">$1</a>',
  )

  return formatted
}

export function formatCodeBlock(text: string): string {
  // Multi-line code blocks: ```code```
  return text.replace(
    /```([\s\S]*?)```/g,
    '<pre class="bg-muted p-3 rounded-md overflow-x-auto"><code class="text-sm font-mono">$1</code></pre>',
  )
}

export function processMessage(text: string): string {
  // First handle code blocks to prevent formatting inside them
  let processed = formatCodeBlock(text)

  // Then apply inline formatting
  processed = formatMessage(processed)

  return processed
}

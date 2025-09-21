"use client"

import { processMessage } from "@/lib/message-formatter"

interface FormattedMessageProps {
  text: string
  className?: string
}

export function FormattedMessage({ text, className = "" }: FormattedMessageProps) {
  const formattedText = processMessage(text)

  return <div className={`leading-relaxed ${className}`} dangerouslySetInnerHTML={{ __html: formattedText }} />
}

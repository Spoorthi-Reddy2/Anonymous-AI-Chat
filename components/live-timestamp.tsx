"use client"

import { useState, useEffect } from "react"

interface LiveTimestampProps {
  timestamp: Date | string
  className?: string
  showRelative?: boolean
}

export function LiveTimestamp({ timestamp, className, showRelative = true }: LiveTimestampProps) {
  const [displayTime, setDisplayTime] = useState("")
  const [relativeTime, setRelativeTime] = useState("")

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffSeconds = Math.floor(diffMs / 1000)
    const diffMinutes = Math.floor(diffSeconds / 60)
    const diffHours = Math.floor(diffMinutes / 60)
    const diffDays = Math.floor(diffHours / 24)

    // Less than 1 minute
    if (diffSeconds < 60) {
      return { relative: "just now", absolute: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }
    }

    // Less than 1 hour
    if (diffMinutes < 60) {
      return { 
        relative: `${diffMinutes} min${diffMinutes === 1 ? "" : "s"} ago`, 
        absolute: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    }

    // Less than 24 hours
    if (diffHours < 24) {
      return { 
        relative: `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`, 
        absolute: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    }

    // Same year
    if (date.getFullYear() === now.getFullYear()) {
      return { 
        relative: `${diffDays} day${diffDays === 1 ? "" : "s"} ago`, 
        absolute: date.toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
      }
    }

    // Different year
    return { 
      relative: `${diffDays} day${diffDays === 1 ? "" : "s"} ago`, 
      absolute: date.toLocaleDateString([], { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
    }
  }

  useEffect(() => {
    const updateTime = () => {
      const date = new Date(timestamp)
      const { relative, absolute } = formatTimestamp(date)
      setRelativeTime(relative)
      setDisplayTime(showRelative ? relative : absolute)
    }

    updateTime()

    // Update every 30 seconds for recent messages, every minute for older ones
    const interval = setInterval(updateTime, 30000)
    
    return () => clearInterval(interval)
  }, [timestamp, showRelative])

  return (
    <span 
      className={className}
      title={relativeTime !== displayTime ? relativeTime : undefined}
    >
      {displayTime}
    </span>
  )
}

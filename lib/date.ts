import { format, isToday, isYesterday, formatDistanceToNow } from "date-fns"
import type { PresenceUser } from "@/hooks/use-presence"

export function formatLastSeen(date: Date): string {
	const now = new Date()
	const ms = now.getTime() - date.getTime()
	if (ms < 60 * 1000) {
		return "Active just now"
	}
	if (isToday(date)) {
		return `Active ${formatDistanceToNow(date)} ago`
	}
	if (isYesterday(date)) {
		return `Last seen yesterday at ${format(date, "p")}`
	}
	return `Last seen ${format(date, "MMM d, p")}`
}

export function formatPresenceText(user: Pick<PresenceUser, "isTyping" | "status" | "lastSeen">): string {
	if (user.isTyping) return "Typing…"
	if (user.status === "invisible") return "Offline"
	if (user.status === "online") return "Active now"
	if (user.status === "away") return `Away · ${formatLastSeen(user.lastSeen)}`
	if (user.status === "busy") return `Busy · ${formatLastSeen(user.lastSeen)}`
	return formatLastSeen(user.lastSeen)
} 
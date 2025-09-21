"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { X, Shield } from "lucide-react"
import type { PresenceUser, UserStatus } from "@/hooks/use-presence"
import { formatPresenceText } from "@/lib/date"

export interface ThreadParticipant extends PresenceUser {
	isThreadStarter?: boolean
	isModerator?: boolean
	lastActiveInThread?: Date
}

interface ThreadParticipantsSidebarProps {
	participants: ThreadParticipant[]
	onClose: () => void
	className?: string
}

const statusRank: Record<UserStatus, number> = {
	online: 0,
	away: 1,
	busy: 2,
	invisible: 3,
}

export function ThreadParticipantsSidebar({ participants, onClose, className }: ThreadParticipantsSidebarProps) {
	const sorted = [...participants]
		.sort((a, b) => statusRank[a.status] - statusRank[b.status])
		.sort((a, b) => Number(b.isTyping) - Number(a.isTyping))

	return (
		<Card className={`w-64 h-full flex flex-col border-l ${className || ""}`}>
			<div className="flex items-center justify-between p-3 border-b">
				<h2 className="text-sm font-semibold">Participants ({sorted.length})</h2>
				<Button variant="ghost" size="icon" onClick={onClose}>
					<X className="h-4 w-4" />
				</Button>
			</div>
			<div className="p-3 space-y-3 overflow-y-auto">
				{sorted.map((user) => {
					const justNow = user.lastActiveInThread && Date.now() - user.lastActiveInThread.getTime() < 60 * 1000
					return (
						<HoverCard key={user.id}>
							<HoverCardTrigger asChild>
								<div className="flex items-center gap-2 cursor-default">
									<div className="relative">
										<Avatar className="h-7 w-7">
											<AvatarImage src={user.avatar || "/placeholder.svg"} />
											<AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
										</Avatar>
										<span
											className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-background ${
												user.status === "online"
													? "bg-green-500"
												: user.status === "away"
												? "bg-yellow-500"
												: user.status === "busy"
												? "bg-red-500"
												: "bg-gray-400"
											}`}
										/>
									</div>
									<div className="flex flex-col min-w-0">
										<span className="text-sm font-medium flex items-center gap-1 truncate">
											{user.name}
											{user.isThreadStarter && <Badge variant="outline">Starter</Badge>}
											{user.isModerator && <Shield className="h-3 w-3 text-blue-500" />}
											{justNow && (
												<span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-accent/20 text-accent-foreground">
													just now
												</span>
											)}
										</span>
										<span className="text-xs text-muted-foreground truncate">
											{user.isTyping ? "typing…" : formatPresenceText(user)}
										</span>
									</div>
								</div>
							</HoverCardTrigger>
							<HoverCardContent className="p-3 w-60">
								<div className="flex items-center gap-2">
									<Avatar>
										<AvatarImage src={user.avatar || "/placeholder.svg"} />
										<AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
									</Avatar>
									<div>
										<p className="font-medium">{user.name}</p>
										<p className="text-xs text-muted-foreground">{formatPresenceText(user)}</p>
									</div>
								</div>
							</HoverCardContent>
						</HoverCard>
					)
				})}
			</div>
		</Card>
	)
} 
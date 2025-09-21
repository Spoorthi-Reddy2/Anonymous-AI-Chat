"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Settings, User, Palette } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { AvatarSelector } from "@/components/avatar-selector"
import type { AnonymousUser } from "@/hooks/use-anonymous-user"
import type { UserStatus } from "@/hooks/use-presence"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface UserSettingsProps {
  user: AnonymousUser | null
  onUpdateName: (name: string) => void
  status?: UserStatus
  onUpdateStatus?: (status: UserStatus) => void
}

const COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
]

export function UserSettings({ user, onUpdateName, status = "online", onUpdateStatus }: UserSettingsProps) {
  const [tempName, setTempName] = useState(user?.name || "")
  const [isOpen, setIsOpen] = useState(false)
  const [tempStatus, setTempStatus] = useState<UserStatus>(status)

  const handleSave = () => {
    onUpdateName(tempName)
    if (onUpdateStatus) onUpdateStatus(tempStatus)
    setIsOpen(false)
  }

  if (!user) return null

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          {user.avatar ? (
            <img src={user.avatar || "/placeholder.svg"} alt="Your avatar" className="h-4 w-4 rounded-full" />
          ) : (
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: user.color }} />
          )}
          <span className="text-sm">{user.name}</span>
          <Settings className="h-3 w-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <Card className="p-4 border-0 shadow-none">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="font-medium">User Settings</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Avatar</label>
              <div className="flex items-center gap-3">
                {user.avatar ? (
                  <img src={user.avatar || "/placeholder.svg"} alt="Your avatar" className="h-8 w-8 rounded-full" />
                ) : (
                  <div className="h-8 w-8 rounded-full" style={{ backgroundColor: user.color }} />
                )}
                <AvatarSelector />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Display Name</label>
              <Input
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder="Enter your name"
                maxLength={20}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={tempStatus} onValueChange={(val) => setTempStatus(val as UserStatus)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="online">🟢 Online</SelectItem>
                    <SelectItem value="away">🟡 Away</SelectItem>
                    <SelectItem value="busy">🔴 Busy</SelectItem>
                    <SelectItem value="invisible">⚫ Invisible</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Palette className="h-3 w-3" />
                Your Color
              </label>
              <div className="flex gap-2">
                <div className="h-6 w-6 rounded-full border-2 border-border" style={{ backgroundColor: user.color }} />
                <span className="text-xs text-muted-foreground">Color is assigned automatically</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button onClick={handleSave} size="sm" className="flex-1">
                Save
              </Button>
              <Button onClick={() => setIsOpen(false)} variant="outline" size="sm">
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      </PopoverContent>
    </Popover>
  )
}

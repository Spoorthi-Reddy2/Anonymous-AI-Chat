"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Lock, Users, Copy, Check } from "lucide-react"
import { createPrivateRoomId, generateInviteCode, generateRoomPassword } from "@/lib/room-utils"

export function PrivateRoomCreator() {
  const [isOpen, setIsOpen] = useState(false)
  const [roomName, setRoomName] = useState("")
  const [requirePassword, setRequirePassword] = useState(false)
  const [customPassword, setCustomPassword] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [createdRoom, setCreatedRoom] = useState<{
    id: string
    inviteCode: string
    password?: string
  } | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const router = useRouter()

  const handleCreateRoom = async () => {
    if (!roomName.trim()) return

    setIsCreating(true)
    try {
      const roomId = createPrivateRoomId(roomName)
      const inviteCode = generateInviteCode()
      const password = requirePassword ? customPassword || generateRoomPassword() : undefined

      // Store room info in localStorage for now (in production, this would be in a database)
      const roomInfo = {
        id: roomId,
        name: roomName.trim(),
        isPrivate: true,
        inviteCode,
        password,
        createdAt: new Date().toISOString(),
      }

      localStorage.setItem(`room-${roomId}`, JSON.stringify(roomInfo))

      setCreatedRoom({ id: roomId, inviteCode, password })
    } catch (error) {
      console.error("Failed to create private room:", error)
    } finally {
      setIsCreating(false)
    }
  }

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const handleJoinRoom = () => {
    if (createdRoom) {
      router.push(`/room/${createdRoom.id}`)
      setIsOpen(false)
      setCreatedRoom(null)
      setRoomName("")
      setCustomPassword("")
      setRequirePassword(false)
    }
  }

  const handleReset = () => {
    setCreatedRoom(null)
    setRoomName("")
    setCustomPassword("")
    setRequirePassword(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 bg-transparent">
          <Lock className="h-4 w-4" />
          Create Private Room
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Create Private Room
          </DialogTitle>
        </DialogHeader>

        {!createdRoom ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Room Name</label>
              <Input
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="Enter room name"
                maxLength={30}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <label className="text-sm font-medium">Require Password</label>
                <p className="text-xs text-muted-foreground">Add extra security to your room</p>
              </div>
              <Switch checked={requirePassword} onCheckedChange={setRequirePassword} />
            </div>

            {requirePassword && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Custom Password (optional)</label>
                <Input
                  value={customPassword}
                  onChange={(e) => setCustomPassword(e.target.value)}
                  placeholder="Leave empty for auto-generated"
                  maxLength={20}
                />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button onClick={handleCreateRoom} disabled={!roomName.trim() || isCreating} className="flex-1">
                {isCreating ? "Creating..." : "Create Room"}
              </Button>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-medium">Private Room Created!</h3>
              <p className="text-sm text-muted-foreground">Share these details with others to invite them</p>
            </div>

            <Card className="p-3 space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Invite Code</label>
                <div className="flex gap-2">
                  <Input value={createdRoom.inviteCode} readOnly className="font-mono" />
                  <Button size="sm" variant="outline" onClick={() => copyToClipboard(createdRoom.inviteCode, "invite")}>
                    {copiedField === "invite" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {createdRoom.password && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Password</label>
                  <div className="flex gap-2">
                    <Input value={createdRoom.password} readOnly className="font-mono" />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(createdRoom.password!, "password")}
                    >
                      {copiedField === "password" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Room Link</label>
                <div className="flex gap-2">
                  <Input value={`${window.location.origin}/room/${createdRoom.id}`} readOnly className="text-xs" />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(`${window.location.origin}/room/${createdRoom.id}`, "link")}
                  >
                    {copiedField === "link" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </Card>

            <div className="flex gap-2">
              <Button onClick={handleJoinRoom} className="flex-1 gap-2">
                <Users className="h-4 w-4" />
                Join Room
              </Button>
              <Button variant="outline" onClick={handleReset}>
                Create Another
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

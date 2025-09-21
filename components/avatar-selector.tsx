"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { generateAvatarOptions } from "@/lib/avatar-generator"
import { useAnonymousUser } from "@/hooks/use-anonymous-user"

export function AvatarSelector() {
  const { user, updateUserAvatar } = useAnonymousUser()
  const [isOpen, setIsOpen] = useState(false)

  if (!user) return null

  const avatarOptions = generateAvatarOptions(user.id)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 rounded-full p-0">
          <img src={user.avatar || "/placeholder.svg"} alt="Your avatar" className="h-8 w-8 rounded-full" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Choose Your Avatar</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-3 gap-4 py-4">
          {avatarOptions.map((avatar, index) => (
            <button
              key={index}
              onClick={() => {
                updateUserAvatar(avatar)
                setIsOpen(false)
              }}
              className={`rounded-full p-2 transition-colors hover:bg-muted ${
                user.avatar === avatar ? "ring-2 ring-emerald-500" : ""
              }`}
            >
              <img
                src={avatar || "/placeholder.svg"}
                alt={`Avatar option ${index + 1}`}
                className="h-16 w-16 rounded-full"
              />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

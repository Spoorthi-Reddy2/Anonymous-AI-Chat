"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { CategoryFilter } from "@/components/category-filter"
import { MessageCircle, Users, Bot, ArrowRight, Hash, Filter } from "lucide-react"
import { getCategoryById } from "@/lib/room-categories"
import Link from "next/link"
import { PrivateRoomCreator } from "@/components/private-room-creator"

const FEATURED_ROOMS = [
  {
    id: "general",
    name: "General Chat",
    description: "Open discussion for everyone",
    memberCount: 12,
    isActive: true,
    category: "general",
  },
  {
    id: "tech-talk",
    name: "Tech Talk",
    description: "Discuss technology, programming, and innovation",
    memberCount: 8,
    isActive: true,
    category: "tech",
  },
  {
    id: "ai-discussion",
    name: "AI Discussion",
    description: "Chat about artificial intelligence and machine learning",
    memberCount: 15,
    isActive: true,
    category: "tech",
  },
  {
    id: "game-night",
    name: "Game Night",
    description: "Discuss your favorite games and find gaming buddies",
    memberCount: 9,
    isActive: true,
    category: "gaming",
  },
  {
    id: "study-group",
    name: "Study Group",
    description: "Collaborative learning and homework help",
    memberCount: 6,
    isActive: false,
    category: "learning",
  },
  {
    id: "creative-corner",
    name: "Creative Corner",
    description: "Share your art, music, and creative projects",
    memberCount: 4,
    isActive: false,
    category: "creative",
  },
]

export default function HomePage() {
  const [roomName, setRoomName] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const router = useRouter()

  const handleJoinRoom = () => {
    if (!roomName.trim()) return

    const sanitizedRoom = roomName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")

    if (sanitizedRoom) {
      router.push(`/room/${encodeURIComponent(sanitizedRoom)}`)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleJoinRoom()
    }
  }

  const filteredRooms = selectedCategory
    ? FEATURED_ROOMS.filter((room) => room.category === selectedCategory)
    : FEATURED_ROOMS

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <MessageCircle className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold">Anonymous AI Chat</h1>
          </div>
          <p className="text-muted-foreground">
            Join anonymous chat rooms and interact with AI assistants. No registration required.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Join/Create Room */}
        <Card className="p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Hash className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Join or Create a Room</h2>
          </div>
          <div className="flex gap-3 mb-3">
            <Input
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter room name (e.g., study-group, gaming, music)"
              className="flex-1"
              maxLength={50}
            />
            <Button onClick={handleJoinRoom} disabled={!roomName.trim()} className="gap-2">
              Join Room
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">Room names are automatically formatted and made URL-safe</p>
            <PrivateRoomCreator />
          </div>
        </Card>

        {/* Featured Rooms */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Featured Rooms</h2>
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Filter by category:</span>
            </div>
            <CategoryFilter selectedCategory={selectedCategory} onCategoryChange={setSelectedCategory} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredRooms.map((room) => {
              const category = getCategoryById(room.category)
              return (
                <Card key={room.id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-medium">{room.name}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {category && (
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{ borderColor: category.color, color: category.color }}
                        >
                          {category.icon} {category.name}
                        </Badge>
                      )}
                      <Badge variant={room.isActive ? "default" : "secondary"} className="text-xs">
                        {room.isActive ? "Active" : "Quiet"}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{room.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-3 w-3" />
                      <span>{room.memberCount} online</span>
                    </div>
                    <Link href={`/room/${room.id}`}>
                      <Button size="sm" variant="outline">
                        Join
                      </Button>
                    </Link>
                  </div>
                </Card>
              )
            })}
          </div>

          {filteredRooms.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No rooms found in this category.</p>
              <Button variant="outline" size="sm" onClick={() => setSelectedCategory(null)} className="mt-2">
                Show All Rooms
              </Button>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6 text-center">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">Anonymous Chat</h3>
            <p className="text-sm text-muted-foreground">
              Chat without revealing your identity. Choose your own display name.
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mx-auto mb-4">
              <Bot className="h-6 w-6 text-accent" />
            </div>
            <h3 className="font-semibold mb-2">AI Integration</h3>
            <p className="text-sm text-muted-foreground">
              Ask questions to Gemini and Perplexity AI directly in chat rooms.
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-secondary" />
            </div>
            <h3 className="font-semibold mb-2">Real-time</h3>
            <p className="text-sm text-muted-foreground">
              Messages appear instantly with live connection status indicators.
            </p>
          </Card>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>Built with Next.js, MongoDB, and Ably for real-time messaging</p>
        </div>
      </div>
    </div>
  )
}

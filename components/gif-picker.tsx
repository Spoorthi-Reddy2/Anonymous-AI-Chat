"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card } from "@/components/ui/card"
import { Search, Loader2, ImageIcon } from "lucide-react"

interface GifPickerProps {
  isOpen: boolean
  onClose: () => void
  onGifSelected: (gifUrl: string, gifTitle: string) => void
}

interface GifData {
  id: string
  title: string
  url: string
  preview: string
}

export function GifPicker({ isOpen, onClose, onGifSelected }: GifPickerProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [gifs, setGifs] = useState<GifData[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("trending")

  const categories = [
    { id: "trending", label: "Trending" },
    { id: "reactions", label: "Reactions" },
    { id: "celebration", label: "Celebration" },
    { id: "funny", label: "Funny" },
  ]

  const searchGifs = async (query: string, category: string = "trending") => {
    setLoading(true)
    try {
      // Using Giphy API (you'll need to add your API key)
      const apiKey = process.env.NEXT_PUBLIC_GIPHY_API_KEY || "demo"
      let url = ""
      
      if (query.trim()) {
        url = `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${encodeURIComponent(query)}&limit=20&rating=g`
      } else {
        url = `https://api.giphy.com/v1/gifs/${category}?api_key=${apiKey}&limit=20&rating=g`
      }

      const response = await fetch(url)
      const data = await response.json()

      if (data.data) {
        const gifData = data.data.map((gif: any) => ({
          id: gif.id,
          title: gif.title || "GIF",
          url: gif.images.original.url,
          preview: gif.images.preview_gif?.url || gif.images.fixed_height_small.url,
        }))
        setGifs(gifData)
      }
    } catch (error) {
      console.error("Error fetching GIFs:", error)
      // Fallback to demo GIFs if API fails
      setGifs([
        {
          id: "demo1",
          title: "Demo GIF 1",
          url: "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif",
          preview: "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif",
        },
        {
          id: "demo2", 
          title: "Demo GIF 2",
          url: "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
          preview: "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      searchGifs("", selectedCategory)
    }
  }, [isOpen, selectedCategory])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      searchGifs(searchQuery.trim())
    } else {
      searchGifs("", selectedCategory)
    }
  }

  const handleGifClick = (gif: GifData) => {
    onGifSelected(gif.url, gif.title)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Choose a GIF</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search GIFs..."
              className="flex-1"
            />
            <Button type="submit" disabled={loading}>
              <Search className="h-4 w-4" />
            </Button>
          </form>

          {/* Categories */}
          <div className="flex gap-2 flex-wrap">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                disabled={loading}
              >
                {category.label}
              </Button>
            ))}
          </div>

          {/* GIF Grid */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="ml-2">Loading GIFs...</span>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {gifs.map((gif) => (
                  <Card
                    key={gif.id}
                    className="cursor-pointer hover:bg-accent transition-colors"
                    onClick={() => handleGifClick(gif)}
                  >
                    <div className="aspect-square relative overflow-hidden rounded-lg">
                      <img
                        src={gif.preview}
                        alt={gif.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-2">
                      <p className="text-xs text-muted-foreground truncate">
                        {gif.title}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {gifs.length === 0 && !loading && (
            <div className="text-center py-8 text-muted-foreground">
              <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No GIFs found</p>
              <p className="text-sm">Try a different search term</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Room categories and filtering system
export interface RoomCategory {
  id: string
  name: string
  icon: string
  color: string
  description: string
}

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    id: "general",
    name: "General",
    icon: "💬",
    color: "#6b7280",
    description: "Open discussions and casual chat",
  },
  {
    id: "tech",
    name: "Technology",
    icon: "💻",
    color: "#3b82f6",
    description: "Programming, AI, and tech discussions",
  },
  {
    id: "gaming",
    name: "Gaming",
    icon: "🎮",
    color: "#8b5cf6",
    description: "Video games and gaming culture",
  },
  {
    id: "creative",
    name: "Creative",
    icon: "🎨",
    color: "#ec4899",
    description: "Art, music, writing, and creativity",
  },
  {
    id: "learning",
    name: "Learning",
    icon: "📚",
    color: "#10b981",
    description: "Study groups and educational discussions",
  },
  {
    id: "lifestyle",
    name: "Lifestyle",
    icon: "🌟",
    color: "#f59e0b",
    description: "Health, fitness, travel, and life",
  },
]

export function getCategoryById(id: string): RoomCategory | undefined {
  return ROOM_CATEGORIES.find((cat) => cat.id === id)
}

export function getCategoryColor(categoryId: string): string {
  const category = getCategoryById(categoryId)
  return category?.color || "#6b7280"
}

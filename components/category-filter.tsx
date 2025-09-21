"use client"

import { Button } from "@/components/ui/button"
import { ROOM_CATEGORIES } from "@/lib/room-categories"

interface CategoryFilterProps {
  selectedCategory: string | null
  onCategoryChange: (categoryId: string | null) => void
}

export function CategoryFilter({ selectedCategory, onCategoryChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={selectedCategory === null ? "default" : "outline"}
        size="sm"
        onClick={() => onCategoryChange(null)}
        className="gap-2"
      >
        All Categories
      </Button>
      {ROOM_CATEGORIES.map((category) => (
        <Button
          key={category.id}
          variant={selectedCategory === category.id ? "default" : "outline"}
          size="sm"
          onClick={() => onCategoryChange(category.id)}
          className="gap-2"
          style={{
            backgroundColor: selectedCategory === category.id ? category.color : undefined,
            borderColor: category.color,
            color: selectedCategory === category.id ? "white" : category.color,
          }}
        >
          <span>{category.icon}</span>
          {category.name}
        </Button>
      ))}
    </div>
  )
}

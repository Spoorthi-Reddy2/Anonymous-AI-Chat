"use client"

import { useState } from "react"
import { Search, Filter, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

interface SearchFilters {
  roomId?: string
  userId?: string
  dateFrom?: string
  dateTo?: string
  pinnedOnly?: boolean
}

interface SearchBarProps {
  onSearch: (query: string, filters: SearchFilters) => void
  currentRoomId?: string
}

export function SearchBar({ onSearch, currentRoomId }: SearchBarProps) {
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<SearchFilters>({
    roomId: currentRoomId,
  })
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = () => {
    if (query.trim()) {
      onSearch(query, filters)
    }
  }

  const clearFilters = () => {
    setFilters({ roomId: currentRoomId })
  }

  const hasActiveFilters = Object.values(filters).some((v) => v !== undefined && v !== "" && v !== currentRoomId)

  return (
    <div className="flex gap-2 p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search messages..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="pl-10"
        />
      </div>

      <Popover open={showFilters} onOpenChange={setShowFilters}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="icon" className="relative bg-transparent">
            <Filter className="h-4 w-4" />
            {hasActiveFilters && <div className="absolute -top-1 -right-1 h-2 w-2 bg-emerald-500 rounded-full" />}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="end">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Search Filters</h4>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="userId">User ID</Label>
                <Input
                  id="userId"
                  placeholder="Filter by user ID"
                  value={filters.userId || ""}
                  onChange={(e) => setFilters((prev) => ({ ...prev, userId: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="dateFrom">From Date</Label>
                  <Input
                    id="dateFrom"
                    type="date"
                    value={filters.dateFrom || ""}
                    onChange={(e) => setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="dateTo">To Date</Label>
                  <Input
                    id="dateTo"
                    type="date"
                    value={filters.dateTo || ""}
                    onChange={(e) => setFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="pinnedOnly"
                  checked={filters.pinnedOnly || false}
                  onCheckedChange={(checked) => setFilters((prev) => ({ ...prev, pinnedOnly: checked as boolean }))}
                />
                <Label htmlFor="pinnedOnly">Pinned messages only</Label>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Button onClick={handleSearch} disabled={!query.trim()}>
        Search
      </Button>
    </div>
  )
}

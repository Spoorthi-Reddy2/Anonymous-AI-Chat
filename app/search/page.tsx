"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { SearchBar } from "@/components/search-bar"
import { SearchResults } from "@/components/search-results"

interface SearchFilters {
  roomId?: string
  userId?: string
  dateFrom?: string
  dateTo?: string
  pinnedOnly?: boolean
}

interface SearchResult {
  _id: string
  text: string
  user: { id: string; name: string; avatar?: string }
  roomId: string
  createdAt: string
  pinned?: boolean
  score?: number
}

export default function SearchPage() {
  const router = useRouter()
  const [results, setResults] = useState<SearchResult[]>([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0,
  })
  const [loading, setLoading] = useState(false)
  const [currentQuery, setCurrentQuery] = useState("")
  const [currentFilters, setCurrentFilters] = useState<SearchFilters>({})

  const performSearch = async (query: string, filters: SearchFilters, page = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        q: query,
        page: page.toString(),
        limit: "50",
      })

      // Add filters to params
      if (filters.roomId) params.set("roomId", filters.roomId)
      if (filters.userId) params.set("userId", filters.userId)
      if (filters.dateFrom) params.set("dateFrom", filters.dateFrom)
      if (filters.dateTo) params.set("dateTo", filters.dateTo)
      if (filters.pinnedOnly) params.set("pinnedOnly", "true")

      const response = await fetch(`/api/search?${params}`)
      const data = await response.json()

      if (response.ok) {
        setResults(data.messages)
        setPagination(data.pagination)
        setCurrentQuery(query)
        setCurrentFilters(filters)
      } else {
        console.error("Search error:", data.error)
      }
    } catch (error) {
      console.error("Search failed:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    if (currentQuery) {
      performSearch(currentQuery, currentFilters, page)
    }
  }

  const handleNavigateToMessage = (roomId: string, messageId: string) => {
    router.push(`/room/${roomId}?highlight=${messageId}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto">
        <SearchBar onSearch={performSearch} />

        <div className="p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500" />
            </div>
          ) : (
            <SearchResults
              results={results}
              pagination={pagination}
              onPageChange={handlePageChange}
              onNavigateToMessage={handleNavigateToMessage}
            />
          )}
        </div>
      </div>
    </div>
  )
}

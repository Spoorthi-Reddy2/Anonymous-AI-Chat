"use client"
import { formatDistanceToNow } from "date-fns"
import { MessageSquare, Pin, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FormattedMessage } from "@/components/formatted-message"

interface SearchResult {
  _id: string
  text: string
  user: { id: string; name: string; avatar?: string }
  roomId: string
  createdAt: string
  pinned?: boolean
  score?: number
}

interface SearchResultsProps {
  results: SearchResult[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
  onPageChange: (page: number) => void
  onNavigateToMessage: (roomId: string, messageId: string) => void
}

export function SearchResults({ results, pagination, onPageChange, onNavigateToMessage }: SearchResultsProps) {
  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">No messages found</h3>
        <p className="text-muted-foreground">Try adjusting your search query or filters</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Found {pagination.total} messages</p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {pagination.page} of {pagination.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page >= pagination.pages}
            onClick={() => onPageChange(pagination.page + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {results.map((result) => (
          <Card key={result._id} className="p-4 hover:bg-muted/50 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">{result.user.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {result.user.id}
                    </Badge>
                  </div>
                  {result.pinned && <Pin className="h-4 w-4 text-emerald-500" />}
                </div>

                <div className="mb-2">
                  <FormattedMessage text={result.text} />
                </div>

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Room: {result.roomId}</span>
                  <span>{formatDistanceToNow(new Date(result.createdAt))} ago</span>
                  {result.score && <span>Relevance: {Math.round(result.score * 100)}%</span>}
                </div>
              </div>

              <Button variant="outline" size="sm" onClick={() => onNavigateToMessage(result.roomId, result._id)}>
                Go to message
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

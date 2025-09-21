"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { HelpCircle } from "lucide-react"

export function FormattingHelp() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <HelpCircle className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <Card className="p-4 border-0 shadow-none">
          <div className="space-y-3">
            <h4 className="font-medium">Message Formatting</h4>
            <div className="space-y-2 text-sm">
              <div>
                <code className="bg-muted px-1 rounded">**bold**</code> or{" "}
                <code className="bg-muted px-1 rounded">__bold__</code>
                <div className="text-muted-foreground">
                  Makes text <strong>bold</strong>
                </div>
              </div>
              <div>
                <code className="bg-muted px-1 rounded">*italic*</code> or{" "}
                <code className="bg-muted px-1 rounded">_italic_</code>
                <div className="text-muted-foreground">
                  Makes text <em>italic</em>
                </div>
              </div>
              <div>
                <code className="bg-muted px-1 rounded">`code`</code>
                <div className="text-muted-foreground">
                  Formats as <code className="bg-muted px-1 rounded">code</code>
                </div>
              </div>
              <div>
                <code className="bg-muted px-1 rounded">```code block```</code>
                <div className="text-muted-foreground">Multi-line code block</div>
              </div>
              <div>
                <code className="bg-muted px-1 rounded">[link](url)</code>
                <div className="text-muted-foreground">Creates a clickable link</div>
              </div>
            </div>
          </div>
        </Card>
      </PopoverContent>
    </Popover>
  )
}

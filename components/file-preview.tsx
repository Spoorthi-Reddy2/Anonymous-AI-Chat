"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ImageLightbox } from "@/components/image-lightbox"
import { Download, Eye, File, ImageIcon, Video, Music, FileText } from "lucide-react"

interface FilePreviewProps {
  url: string
  fileName: string
  fileType: string
  fileSize: number
  className?: string
  duration?: number
  isVoiceMessage?: boolean
}

export function FilePreview({ url, fileName, fileType, fileSize, className, duration, isVoiceMessage }: FilePreviewProps) {
  const [showPreview, setShowPreview] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIcon = () => {
    if (fileType.startsWith("image/")) return <ImageIcon className="h-4 w-4" />
    if (fileType.startsWith("video/")) return <Video className="h-4 w-4" />
    if (fileType.startsWith("audio/")) return <Music className="h-4 w-4" />
    if (fileType === "application/pdf") return <FileText className="h-4 w-4" />
    return <File className="h-4 w-4" />
  }

  const renderPreview = () => {
    if (fileType.startsWith("image/")) {
      return (
        <div className="relative">
          <img
            src={url || "/placeholder.svg"}
            alt={fileName}
            className="max-w-full max-h-96 object-contain rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => {
              setLightboxIndex(0)
              setShowPreview(true)
            }}
          />
        </div>
      )
    }

    if (fileType.startsWith("video/")) {
      return (
        <video controls className="max-w-full max-h-96 rounded-lg" preload="metadata">
          <source src={url} type={fileType} />
          Your browser does not support the video tag.
        </video>
      )
    }

    if (fileType.startsWith("audio/") || isVoiceMessage) {
      const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
      }

      return (
        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
          <Music className="h-6 w-6 text-primary" />
          <div className="flex-1">
            <p className="font-medium text-sm">
              {isVoiceMessage ? "Voice Message" : fileName}
            </p>
            {duration && (
              <p className="text-xs text-muted-foreground mb-2">
                Duration: {formatDuration(duration)}
              </p>
            )}
            <audio controls className="w-full">
              <source src={url} type={fileType} />
              Your browser does not support the audio tag.
            </audio>
          </div>
        </div>
      )
    }

    // Default file display
    return (
      <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
        {getFileIcon()}
        <div className="flex-1">
          <p className="font-medium text-sm">{fileName}</p>
          <p className="text-xs text-muted-foreground">{formatFileSize(fileSize)}</p>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setShowPreview(true)} className="h-8 w-8 p-0">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => window.open(url, "_blank")} className="h-8 w-8 p-0">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className={className}>{renderPreview()}</div>

      {/* Image Lightbox */}
      {fileType.startsWith("image/") && (
        <ImageLightbox
          images={[{ url, fileName }]}
          currentIndex={lightboxIndex}
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          onNavigate={setLightboxIndex}
        />
      )}

      {/* Other file types preview dialog */}
      {!fileType.startsWith("image/") && (
        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getFileIcon()}
                {fileName}
              </DialogTitle>
            </DialogHeader>
            <div className="flex justify-center">
              {fileType === "application/pdf" ? (
                <iframe src={url} className="w-full h-[70vh] border rounded" title={fileName} />
              ) : (
                <div className="text-center p-8">
                  <p className="mb-4">Preview not available for this file type.</p>
                  <Button onClick={() => window.open(url, "_blank")}>
                    <Download className="h-4 w-4 mr-2" />
                    Download File
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}

"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Upload, File } from "lucide-react"

interface FileUploadProps {
  onFileUploaded: (fileData: {
    url: string
    fileName: string
    fileSize: number
    fileType: string
  }) => void
  disabled?: boolean
}

export function FileUpload({ onFileUploaded, disabled }: FileUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = async (files: FileList) => {
    if (files.length === 0 || disabled) return

    const file = files[0]
    setUploading(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append("file", file)

      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90))
      }, 100)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Upload failed")
      }

      const fileData = await response.json()
      onFileUploaded(fileData)
    } catch (error) {
      console.error("Upload error:", error)
      alert(error instanceof Error ? error.message : "Upload failed")
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleFileSelect = () => {
    fileInputRef.current?.click()
  }

  if (uploading) {
    return (
      <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
        <File className="h-4 w-4" />
        <div className="flex-1">
          <div className="text-sm font-medium">Uploading...</div>
          <Progress value={uploadProgress} className="h-1 mt-1" />
        </div>
      </div>
    )
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={handleFileSelect} disabled={disabled} className="h-8 w-8 p-0">
        <Upload className="h-4 w-4" />
      </Button>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
        accept="image/*,application/pdf,text/*,video/*,audio/*"
      />

      {/* Drag & Drop Overlay */}
      {dragActive && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center"
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="border-2 border-dashed border-primary rounded-lg p-8 bg-card">
            <Upload className="h-12 w-12 mx-auto mb-4 text-primary" />
            <p className="text-lg font-medium text-center">Drop file to upload</p>
            <p className="text-sm text-muted-foreground text-center mt-2">Max 25MB • Images, PDFs, Videos, Audio</p>
          </div>
        </div>
      )}
    </>
  )
}

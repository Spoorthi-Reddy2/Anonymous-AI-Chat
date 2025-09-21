import { SecurityManager } from "@/lib/security"

export interface ModerationResult {
  isAllowed: boolean
  reason?: string
  severity?: "low" | "medium" | "high"
  flaggedContent?: string[]
}

export class ContentModerator {
  private static bannedWords = [
    // Add your banned words here
    "spam",
    "abuse",
    "harassment",
  ]

  private static suspiciousPatterns = [
    /(.)\1{10,}/, // Repeated characters
    /[A-Z]{20,}/, // Excessive caps
    /(https?:\/\/[^\s]+){3,}/, // Multiple URLs
  ]

  static async moderateText(text: string, userId: string): Promise<ModerationResult> {
    const flaggedContent: string[] = []
    let severity: ModerationResult["severity"] = "low"

    // Check for banned words
    const lowerText = text.toLowerCase()
    for (const word of this.bannedWords) {
      if (lowerText.includes(word)) {
        flaggedContent.push(`Banned word: ${word}`)
        severity = "medium"
      }
    }

    // Check for suspicious patterns
    for (const pattern of this.suspiciousPatterns) {
      if (pattern.test(text)) {
        flaggedContent.push("Suspicious pattern detected")
        severity = "medium"
      }
    }

    // Check text length
    if (text.length > 2000) {
      flaggedContent.push("Message too long")
      severity = "low"
    }

    const isAllowed = flaggedContent.length === 0

    if (!isAllowed) {
      await SecurityManager.logSecurityEvent({
        type: "suspicious_activity",
        userId,
        details: {
          reason: "content_moderation_flag",
          flaggedContent,
          messageText: text.substring(0, 100) + "...",
        },
        timestamp: new Date().toISOString(),
        severity: severity || "low",
      })
    }

    return {
      isAllowed,
      reason: flaggedContent.join(", "),
      severity,
      flaggedContent,
    }
  }

  static async moderateFile(
    fileName: string,
    fileType: string,
    fileSize: number,
    userId: string,
  ): Promise<ModerationResult> {
    const flaggedContent: string[] = []
    let severity: ModerationResult["severity"] = "low"

    // Check file size (already done in upload, but double-check)
    if (fileSize > 25 * 1024 * 1024) {
      flaggedContent.push("File too large")
      severity = "medium"
    }

    // Check for suspicious file names
    const suspiciousNames = ["virus", "malware", "hack", "exploit"]
    const lowerFileName = fileName.toLowerCase()
    for (const name of suspiciousNames) {
      if (lowerFileName.includes(name)) {
        flaggedContent.push(`Suspicious filename: ${name}`)
        severity = "high"
      }
    }

    // Check for executable files
    const executableExtensions = [".exe", ".bat", ".cmd", ".scr", ".com"]
    for (const ext of executableExtensions) {
      if (fileName.toLowerCase().endsWith(ext)) {
        flaggedContent.push("Executable file not allowed")
        severity = "high"
      }
    }

    const isAllowed = flaggedContent.length === 0

    if (!isAllowed) {
      await SecurityManager.logSecurityEvent({
        type: "suspicious_activity",
        userId,
        details: {
          reason: "file_moderation_flag",
          flaggedContent,
          fileName,
          fileType,
          fileSize,
        },
        timestamp: new Date().toISOString(),
        severity: severity || "low",
      })
    }

    return {
      isAllowed,
      reason: flaggedContent.join(", "),
      severity,
      flaggedContent,
    }
  }
}

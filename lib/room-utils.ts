// Room utilities for private rooms and invite system
export interface RoomInfo {
  id: string
  name: string
  isPrivate: boolean
  password?: string
  inviteCode?: string
  createdBy?: string
  createdAt: Date
}

export function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export function generateRoomPassword(): string {
  return Math.random().toString(36).substring(2, 10)
}

export function isPrivateRoom(roomId: string): boolean {
  return roomId.startsWith("private-") || roomId.includes("-private-")
}

export function createPrivateRoomId(baseName: string): string {
  const sanitized = baseName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")

  const timestamp = Date.now().toString(36)
  return `private-${sanitized}-${timestamp}`
}

export function formatRoomName(roomId: string): string {
  if (isPrivateRoom(roomId)) {
    // Extract the base name from private room ID
    const parts = roomId.split("-")
    if (parts.length >= 3) {
      return parts.slice(1, -1).join(" ")
    }
  }
  return roomId.replace(/-/g, " ")
}

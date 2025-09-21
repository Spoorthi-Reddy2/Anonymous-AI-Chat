// Avatar generation utility for anonymous users
export function generateAvatar(userId: string): string {
  // Simple deterministic avatar generation based on user ID
  const seed = userId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)

  // Avatar styles
  const styles = [
    "adventurer",
    "avataaars",
    "big-smile",
    "bottts",
    "fun-emoji",
    "micah",
    "miniavs",
    "open-peeps",
    "personas",
    "pixel-art",
  ]
  const style = styles[seed % styles.length]

  return `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(userId)}&backgroundColor=transparent`
}

export function generateAvatarOptions(userId: string): string[] {
  // Generate 6 different avatar options for user to choose from
  const baseStyles = ["adventurer", "avataaars", "big-smile", "bottts", "fun-emoji", "micah"]
  return baseStyles.map(
    (style) =>
      `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(userId)}&backgroundColor=transparent`,
  )
}

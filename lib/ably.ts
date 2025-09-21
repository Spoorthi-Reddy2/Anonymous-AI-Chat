import Ably from "ably"

let ablyClient: Ably.Realtime | null = null

export async function getAblyClient(): Promise<Ably.Realtime> {
  if (ablyClient) {
    return ablyClient
  }

  // Get token from server
  const response = await fetch("/api/ably-token")
  const tokenRequest = await response.json()

  ablyClient = new Ably.Realtime({
    authCallback: (tokenParams, callback) => {
      callback(null, tokenRequest)
    },
  })

  return ablyClient
}

export function closeAblyConnection() {
  if (ablyClient) {
    ablyClient.close()
    ablyClient = null
  }
}

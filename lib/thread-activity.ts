const threadToUserActivity: Map<string, Map<string, Date>> = new Map()

export function recordThreadActivity(userId: string, threadId: string, at: Date = new Date()) {
	let userMap = threadToUserActivity.get(threadId)
	if (!userMap) {
		userMap = new Map()
		threadToUserActivity.set(threadId, userMap)
	}
	userMap.set(userId, at)
}

export function getUserThreadActivity(userId: string, threadId: string): Date | undefined {
	return threadToUserActivity.get(threadId)?.get(userId)
}

export function getThreadActivity(threadId: string): Map<string, Date> {
	return threadToUserActivity.get(threadId) ?? new Map()
}

export function clearThreadActivity(threadId: string) {
	threadToUserActivity.delete(threadId)
} 
import { redis } from "./redis"

interface CircuitBreakerState {
  failures: number
  lastFailure: number
  state: "closed" | "open" | "half-open"
}

export class CircuitBreaker {
  private key: string
  private failureThreshold: number
  private timeout: number

  constructor(key: string, failureThreshold = 5, timeoutMs = 30000) {
    this.key = `cb:${key}`
    this.failureThreshold = failureThreshold
    this.timeout = timeoutMs
  }

  async getState(): Promise<CircuitBreakerState> {
    const raw = await redis.get(this.key)
    return raw ? JSON.parse(raw as string) : { failures: 0, lastFailure: 0, state: "closed" }
  }

  async setState(state: CircuitBreakerState) {
    await redis.set(this.key, JSON.stringify(state), { ex: (this.timeout * 2) / 1000 })
  }

  async canExecute(): Promise<boolean> {
    const state = await this.getState()
    const now = Date.now()

    if (state.state === "closed") {
      return true
    }

    if (state.state === "open") {
      if (now - state.lastFailure > this.timeout) {
        // Transition to half-open
        await this.setState({ ...state, state: "half-open" })
        return true
      }
      return false
    }

    // half-open state
    return true
  }

  async onSuccess() {
    await this.setState({ failures: 0, lastFailure: 0, state: "closed" })
  }

  async onFailure() {
    const state = await this.getState()
    const newFailures = state.failures + 1
    const newState: CircuitBreakerState = {
      failures: newFailures,
      lastFailure: Date.now(),
      state: newFailures >= this.failureThreshold ? "open" : "closed",
    }
    await this.setState(newState)
  }
}

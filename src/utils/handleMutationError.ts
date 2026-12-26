import { TokenExpiredError } from '../services/bookingErrors'
import { useAuthStore } from '../store/authStore'

/**
 * Call in mutation onError handlers.
 * Returns true if the error was a TokenExpiredError (checkSession handles the
 * logout + toast — the caller must NOT show an additional generic error toast).
 * Returns false for all other errors so the caller can show its own message.
 */
export function handleMutationError(error: unknown): boolean {
  if (error instanceof TokenExpiredError) {
    useAuthStore.getState().checkSession()
    return true
  }
  return false
}

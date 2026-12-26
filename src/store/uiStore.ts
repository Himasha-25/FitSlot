/**
 * Thin compatibility shim — all toast state now lives in toastStore.
 * useAuth.ts is updated to call useToastStore directly; this file is kept
 * only to avoid breaking any future imports during the migration.
 */
export { useToastStore as useUIStore } from './toastStore'
export type { Toast } from './toastStore'

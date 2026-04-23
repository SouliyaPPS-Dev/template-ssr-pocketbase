import PocketBase from 'pocketbase'
import { env } from '~/env'

export const pb = new PocketBase(env.VITE_POCKETBASE_URL)

// Disable auto-cancellation to prevent React re-renders from cancelling
// legitimate requests like the OAuth2 realtime connection.
pb.autoCancellation(false)

// Optional: auto-load auth from cookie in SSR/Client
// For SSR, you'll need to handle cookie synchronization between server and client

// =============================================================================
// SERVER SETUP
// =============================================================================

/** Server-side PocketBase instance - never exposed to client */
export const serverPB = new PocketBase(env.VITE_POCKETBASE_URL)
serverPB.autoCancellation(false)

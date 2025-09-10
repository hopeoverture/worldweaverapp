/**
 * Application configuration and validation.
 * Import this early to validate environment variables at startup.
 */

// Import env validation (this runs validation on import)
import { env, getPublicEnv, getServerEnv } from "./env";

/**
 * Application configuration derived from validated environment variables.
 */
export const config = {
  // Public configuration (safe for client)
  public: {
    supabaseUrl: getPublicEnv("NEXT_PUBLIC_SUPABASE_URL"),
    supabaseAnonKey: getPublicEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    appUrl: getPublicEnv("NEXT_PUBLIC_APP_URL"),
  },

  // Server-only configuration
  server: typeof window === "undefined" ? {
    supabaseServiceRoleKey: getServerEnv("SUPABASE_SERVICE_ROLE_KEY"),
    nodeEnv: getServerEnv("NODE_ENV"),
    vercelKvUrl: getServerEnv("VERCEL_KV_REST_API_URL"),
    vercelKvToken: getServerEnv("VERCEL_KV_REST_API_TOKEN"),
    sentryDsn: getServerEnv("SENTRY_DSN"),
    uploadthingSecret: getServerEnv("UPLOADTHING_SECRET"),
    uploadthingAppId: getServerEnv("UPLOADTHING_APP_ID"),
  } : {} as Record<string, never>,

  // Feature flags
  features: {
    enableDebugMode: env.server.NODE_ENV === "development",
    enableTelemetry: typeof window === "undefined" && Boolean(env.server.SENTRY_DSN),
    enableKvCache: typeof window === "undefined" && Boolean(env.server.VERCEL_KV_REST_API_URL),
    enableUploads: typeof window === "undefined" && Boolean(env.server.UPLOADTHING_SECRET),
  },
} as const;

export { env };
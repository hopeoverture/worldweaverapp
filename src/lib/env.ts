import { z } from "zod";

/**
 * Public vars are exposed to the client (via NEXT_PUBLIC_*).
 * Server vars MUST NOT be accessed from client code.
 */
const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(10),
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

/**
 * Server-only vars — NEVER leak to client.
 */
const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10),
  NODE_ENV: z.enum(["development", "production", "test"]),
  
  // Optional server vars
  VERCEL_KV_REST_API_URL: z.string().url().optional().or(z.literal('')),
  VERCEL_KV_REST_API_TOKEN: z.string().optional().or(z.literal('')),
  SENTRY_DSN: z.string().url().optional().or(z.literal('')),
  UPLOADTHING_SECRET: z.string().optional().or(z.literal('')),
  UPLOADTHING_APP_ID: z.string().optional().or(z.literal('')),
});

/**
 * Validate and parse environment variables at runtime.
 * Call this early in your app to fail fast if config is broken.
 */
function validateEnv() {
  // Parse public vars (safe for client)
  const publicResult = publicSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });

  if (!publicResult.success) {
    console.error("❌ Invalid public environment variables:");
    console.error(publicResult.error.flatten().fieldErrors);
    throw new Error("Invalid public environment variables");
  }

  // Only validate server vars on the server
  if (typeof window === "undefined") {
    const serverResult = serverSchema.safeParse({
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
      NODE_ENV: process.env.NODE_ENV,
      VERCEL_KV_REST_API_URL: process.env.VERCEL_KV_REST_API_URL,
      VERCEL_KV_REST_API_TOKEN: process.env.VERCEL_KV_REST_API_TOKEN,
      SENTRY_DSN: process.env.SENTRY_DSN,
      UPLOADTHING_SECRET: process.env.UPLOADTHING_SECRET,
      UPLOADTHING_APP_ID: process.env.UPLOADTHING_APP_ID,
    });

    if (!serverResult.success) {
      console.error("❌ Invalid server environment variables:");
      console.error(serverResult.error.flatten().fieldErrors);
      throw new Error("Invalid server environment variables");
    }

    return {
      public: publicResult.data,
      server: serverResult.data,
    };
  }

  return {
    public: publicResult.data,
    server: {} as z.infer<typeof serverSchema>,
  };
}

// Validate on import (fail fast)
const env = validateEnv();

export { env };

// Export types for use elsewhere
export type PublicEnv = z.infer<typeof publicSchema>;
export type ServerEnv = z.infer<typeof serverSchema>;

/**
 * Utility to get a public env var safely.
 * Use this instead of process.env.NEXT_PUBLIC_* directly.
 */
export function getPublicEnv<K extends keyof PublicEnv>(key: K): PublicEnv[K] {
  return env.public[key];
}

/**
 * Utility to get a server env var safely.
 * Use this instead of process.env.* directly for server vars.
 * Will throw if called from client code.
 */
export function getServerEnv<K extends keyof ServerEnv>(key: K): ServerEnv[K] {
  if (typeof window !== "undefined") {
    throw new Error(`Cannot access server env var "${String(key)}" from client code`);
  }
  return env.server[key];
}
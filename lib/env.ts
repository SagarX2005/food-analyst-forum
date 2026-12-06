import { z } from "zod";

const DEFAULT_EMAIL_FROM = "Food Analyst Forum <noreply@foodanalystforum.com>";

const envSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("Food Analyst Forum"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().min(1).default(DEFAULT_EMAIL_FROM),
  EMAIL_REPLY_TO: z.string().email().optional().or(z.literal("")),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
    EMAIL_REPLY_TO: process.env.EMAIL_REPLY_TO,
    NODE_ENV: process.env.NODE_ENV,
  });

  if (!parsed.success) {
    if (process.env.NODE_ENV === "test") {
      return {
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_APP_NAME: "Food Analyst Forum",
        NEXT_PUBLIC_SUPABASE_URL: "https://placeholder.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "placeholder-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "placeholder-service-role-key",
        RESEND_API_KEY: undefined,
        EMAIL_FROM: DEFAULT_EMAIL_FROM,
        EMAIL_REPLY_TO: undefined,
        NODE_ENV: "test",
      };
    }
    const errors = JSON.stringify(parsed.error.format(), null, 2);
    console.warn(`[WARN] Environment validation warnings:\n${errors}`);
  }

  return (
    parsed.success
      ? parsed.data
      : {
          NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
          NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || "Food Analyst Forum",
          NEXT_PUBLIC_SUPABASE_URL:
            process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
          NEXT_PUBLIC_SUPABASE_ANON_KEY:
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key",
          SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
          RESEND_API_KEY: process.env.RESEND_API_KEY,
          EMAIL_FROM: process.env.EMAIL_FROM || DEFAULT_EMAIL_FROM,
          EMAIL_REPLY_TO: process.env.EMAIL_REPLY_TO,
          NODE_ENV:
            (process.env.NODE_ENV as "development" | "test" | "production") || "development",
        }
  ) as Env;
}

export const env = validateEnv();

/**
 * Returns the Supabase Service Role Key safely for server-only environments.
 * Throws error if invoked on client or if missing on server.
 */
export function getServiceRoleKey(): string {
  if (typeof window !== "undefined") {
    throw new Error("CRITICAL SECURITY ERROR: SUPABASE_SERVICE_ROLE_KEY accessed on client side!");
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for server admin operations but is not defined.",
    );
  }
  return key;
}

export interface EmailConfig {
  apiKey?: string;
  from: string;
  replyTo?: string;
  nodeEnv: "development" | "test" | "production";
}

/**
 * Returns server-only email delivery configuration.
 * Reads live process.env values so runtime/test overrides take effect immediately.
 */
export function getEmailConfig(): EmailConfig {
  if (typeof window !== "undefined") {
    throw new Error("CRITICAL SECURITY ERROR: Email configuration accessed on client side!");
  }

  const rawKey = process.env.RESEND_API_KEY?.trim();
  const rawFrom = process.env.EMAIL_FROM?.trim();
  const rawReplyTo = process.env.EMAIL_REPLY_TO?.trim();
  const nodeEnv =
    (process.env.NODE_ENV as "development" | "test" | "production" | undefined) || "development";

  return {
    apiKey: rawKey || undefined,
    from: rawFrom || DEFAULT_EMAIL_FROM,
    replyTo: rawReplyTo || undefined,
    nodeEnv,
  };
}

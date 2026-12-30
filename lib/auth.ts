import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

type CookieSameSite = "lax" | "strict" | "none";

const client = new MongoClient(process.env.MONGODB_CONNECTION_URI as string);
const db = (await client.connect()).db(process.env.MONGODB_DB_NAME?.trim() || "bechokino");

function normalizeOrigin(value: string | undefined): string | null {
  const candidate = value?.trim();
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function getTrustedOrigins(): string[] {
  const origins = new Set<string>();
  for (const value of [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_BASE_URL,
    ...(process.env.TRUSTED_ORIGINS ?? "").split(","),
  ]) {
    const origin = normalizeOrigin(value);
    if (origin) origins.add(origin);
  }
  return [...origins];
}

function getCookieSameSite(): CookieSameSite {
  const value = process.env.AUTH_COOKIE_SAME_SITE?.trim().toLowerCase();
  if (value === "strict" || value === "none") return value;
  return "lax";
}

const authBaseUrl = process.env.BETTER_AUTH_URL?.trim();
const cookieSameSite = getCookieSameSite();
const useSecureCookies = authBaseUrl
  ? authBaseUrl.startsWith("https://") || cookieSameSite === "none"
  : process.env.NODE_ENV === "production" || cookieSameSite === "none";
const cookieDomain = process.env.AUTH_COOKIE_DOMAIN?.trim();

export const auth = betterAuth({
    baseURL: authBaseUrl,
    trustedOrigins: getTrustedOrigins(),
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
    },
    database: mongodbAdapter(db, {
        client,
        usePlural: true,
        transaction: false,
    }),
    user: {
        additionalFields: {
            role: {
                type: "string",
                input: true,
                required: false,
                defaultValue: "buyer",
            },
            sellerStatus: {
                type: "string",
                input: false,
                required: false,
                defaultValue: "unavailable",
            },
            isBan: {
                type: "boolean",
                input: false,
                required: false,
                defaultValue: false,
            },
        },
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    // Only buyer/seller can be self-selected at registration.
                    // Admin creation and role changes happen server-side only.
                    const role = user.role === "seller" ? "seller" : "buyer";
                    return {
                        data: {
                            ...user,
                            role,
                            sellerStatus: role === "seller" ? "pending" : "unavailable",
                            isBan: false,
                        },
                    };
                },
            },
            update: {
                before: async (user) => {
                    // Role, seller approval and ban state are managed only by
                    // the Express admin service, never by Better Auth clients.
                    // Better Auth merges hook results over the original update
                    // payload, so forbidden fields must be removed from the
                    // incoming object itself, not just from a copy.
                    const data = user as Record<string, unknown>;
                    delete data.role;
                    delete data.sellerStatus;
                    delete data.isBan;
                    delete data.isBanned;
                    return { data: data as typeof user };
                },
            },
        },
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
        disableSessionRefresh: true,
        cookieCache: {
            enabled: false,
        },
    },
    advanced: {
        useSecureCookies,
        ...(cookieDomain
            ? { crossSubDomainCookies: { enabled: true, domain: cookieDomain } }
            : {}),
        defaultCookieAttributes: {
            httpOnly: true,
            sameSite: cookieSameSite,
            path: "/",
        },
    },
});

import path from "node:path"
import { fileURLToPath } from "node:url"
import type { NextConfig } from "next"

const projectRoot = path.dirname(fileURLToPath(import.meta.url))

// `NEXT_PUBLIC_API_URL` points at the Express backend (for example
// https://bechokino-server.vercel.app). In the browser, API calls go through
// the same-origin `/backend-api` rewrite below so the HTTP-only Better Auth
// cookie set by this app is forwarded to Express instead of being withheld
// from a cross-origin request.
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")
const backendOrigin = configuredApiUrl
    ? configuredApiUrl.endsWith("/api")
        ? configuredApiUrl.slice(0, -4)
        : configuredApiUrl
    : null

const nextConfig: NextConfig = {
    // Keep Turbopack scoped to this app even if a lockfile exists in a parent folder.
    turbopack: {
        root: projectRoot,
    },
    async rewrites() {
        if (!backendOrigin) return []
        return [
            {
                source: "/backend-api/:path*",
                destination: `${backendOrigin}/:path*`,
            },
        ]
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
            },
        ]
    }
}

export default nextConfig

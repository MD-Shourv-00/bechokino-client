import path from "node:path"
import { fileURLToPath } from "node:url"
import type { NextConfig } from "next"

const projectRoot = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
    // Keep Turbopack scoped to this app even if a lockfile exists in a parent folder.
    turbopack: {
        root: projectRoot,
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

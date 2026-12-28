import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: process.env.NEXT_PUBLIC_BASE_URL,
    sessionOptions: {
        refetchInterval: 0,
        refetchOnWindowFocus: false,
    },
    plugins: [inferAdditionalFields({
        user: {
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
    })],
})

export const { signIn, signUp, useSession, signOut } = authClient;

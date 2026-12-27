import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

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
                input: true
            },
            sellerStatus: {
                type: "string",
                input: true,
                required: false,
                defaultValue: "free"
            },
            isBan: {
                type: "boolean",
                input: false,
                required: false,
                defaultValue: false,
            },
       
        }
    }), jwtClient()],
})

export const { signIn, signUp, useSession, updateUser, signOut } = authClient;
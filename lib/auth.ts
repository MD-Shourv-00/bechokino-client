import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_CONNECTION_URI as string);
const db = client.db("bechokino");

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
    },
    database: mongodbAdapter(db, {
        client,
    }),
    user: {
        additionalFields: {
            role: {
                type: "string",
                input: true,
                required: true,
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
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    if (user.role === "seller") {
                        return {
                            data: {
                                ...user,
                                sellerStatus: "pending",
                                isBan: false
                            }
                        }
                    }
                    return {
                        data: {
                            ...user,
                            sellerStatus: "unavailable",
                            isBan: false
                        }
                    }

                }
            }
        }
    },
    plugins: [
        jwt({
            jwt: {
                issuer: process.env.BETTER_AUTH_URL,
                expirationTime: "15m",
            },
        }),
    ],
    session: {
        disableSessionRefresh: true,
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60, // 5 minutes
        },
    },
});
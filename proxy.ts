import { NextRequest, NextResponse } from "next/server";
import { getSessionServer } from "./lib/currentUserSession/getSessionServer";

export async function proxy(request: NextRequest) {
    const { user } = await getSessionServer();

    const pathname = request.nextUrl.pathname;


    // Prevent blocked users from accessing protected pages
    return NextResponse.next();
}

export const config = {
    matcher: [
    ],
};
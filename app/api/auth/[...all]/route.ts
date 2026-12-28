import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Session tokens belong in the HTTP-only cookie only. Better Auth includes the
 * raw token in some JSON payloads (sign-in, sign-up, get-session); remove it
 * before the response reaches browser JavaScript.
 */
function stripTokenFields(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripTokenFields);
  }
  if (!isRecord(value)) {
    return value;
  }
  const sanitized: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (key === "token") continue;
    sanitized[key] = stripTokenFields(entry);
  }
  return sanitized;
}

async function removeTokensFromResponse(response: Response): Promise<Response> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return response;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return response;
  }

  const headers = new Headers(response.headers);
  const cookies = response.headers.getSetCookie();
  if (cookies.length > 0) {
    headers.delete("set-cookie");
    for (const cookie of cookies) headers.append("set-cookie", cookie);
  }
  headers.delete("content-length");

  return new Response(JSON.stringify(stripTokenFields(payload)), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function GET(request: Request): Promise<Response> {
  const response = await handlers.GET(request);
  return removeTokensFromResponse(response);
}

export async function POST(request: Request): Promise<Response> {
  const response = await handlers.POST(request);
  return removeTokensFromResponse(response);
}

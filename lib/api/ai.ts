import { apiRequest } from "@/lib/api/client"
import type { ListingCondition } from "@/types/marketplace"

export interface AiChatHistoryMessage {
  role: "user" | "assistant"
  content: string
}

export interface AiChatRequest {
  message: string
  conversationId?: string
  history?: AiChatHistoryMessage[]
}

export interface AiProductRecommendation {
  id: string
  title: string
  price: number
  image: string
  condition: ListingCondition
  location: string
}

export interface AiChatResponse {
  reply: string
  products: AiProductRecommendation[]
  conversationId?: string
}

export async function sendAiChatMessage(
  request: AiChatRequest,
): Promise<AiChatResponse> {
  const result = await apiRequest<AiChatResponse>("/ai/chat", {
    method: "POST",
    body: JSON.stringify({
      message: request.message,
      ...(request.conversationId
        ? { conversationId: request.conversationId }
        : {}),
      ...(request.history && request.history.length > 0
        ? { history: request.history }
        : {}),
    }),
  })

  const payload = result.data
  return {
    reply: typeof payload.reply === "string" ? payload.reply : "",
    products: Array.isArray(payload.products) ? payload.products : [],
    ...(payload.conversationId
      ? { conversationId: payload.conversationId }
      : {}),
  }
}

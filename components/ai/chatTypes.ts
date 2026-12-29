import type { AiProductRecommendation } from "@/lib/api/ai"

export interface AiChatMessageItem {
  id: string
  role: "user" | "assistant"
  content: string
  products?: AiProductRecommendation[]
  isWelcome?: boolean
}

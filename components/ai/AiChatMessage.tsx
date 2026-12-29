import { Bot, UserRound } from "lucide-react"
import AiProductCard from "@/components/ai/AiProductCard"
import type { AiChatMessageItem } from "@/components/ai/chatTypes"
import { cn } from "@/lib/utils"

export default function AiChatMessage({
  message,
}: {
  message: AiChatMessageItem
}) {
  const isUser = message.role === "user"

  return (
    <div className={cn("flex gap-2.5", isUser ? "flex-row-reverse" : "flex-row")}>
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-full)]",
          isUser
            ? "bg-[var(--color-primary)] text-[var(--color-text-inverse)]"
            : "bg-[var(--color-primary-light)] text-[var(--color-primary)]",
        )}
      >
        {isUser ? <UserRound className="size-4" /> : <Bot className="size-4" />}
      </span>

      <div
        className={cn(
          "flex max-w-[85%] min-w-0 flex-col gap-2",
          isUser && "items-end",
        )}
      >
        <div
          className={cn(
            "rounded-[var(--radius-lg)] px-3.5 py-2.5 text-sm leading-relaxed shadow-[var(--shadow-sm)]",
            isUser
              ? "rounded-tr-sm bg-[var(--color-primary)] text-[var(--color-text-inverse)]"
              : "rounded-tl-sm border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]",
          )}
        >
          <span className="sr-only">{isUser ? "You said: " : "BechoKino AI Assistant said: "}</span>
          <p className="whitespace-pre-line break-words">{message.content}</p>
        </div>

        {message.products && message.products.length > 0 && (
          <div className="grid w-full gap-2">
            {message.products.map((product) => (
              <AiProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

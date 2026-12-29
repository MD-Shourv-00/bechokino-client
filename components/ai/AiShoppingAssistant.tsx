"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import {
  AlertCircle,
  Bot,
  MessageCircle,
  RotateCw,
  Send,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import AiChatMessage from "@/components/ai/AiChatMessage"
import type { AiChatMessageItem } from "@/components/ai/chatTypes"
import { ApiClientError } from "@/lib/api/client"
import {
  sendAiChatMessage,
  type AiChatHistoryMessage,
} from "@/lib/api/ai"
import { cn } from "@/lib/utils"

const MAX_MESSAGE_LENGTH = 1000
const MAX_HISTORY_MESSAGES = 10
const MAX_HISTORY_CONTENT_LENGTH = 1800
const WELCOME_MESSAGE_ID = "welcome"
const WELCOME_TEXT =
  "Hi! I'm the BechoKino AI Assistant. Tell me what you're looking for — a product, your budget, condition (new or used), or a location — and I'll search real BechoKino listings for you. You can write in English, Bangla or Banglish."

const WELCOME_MESSAGE: AiChatMessageItem = {
  id: WELCOME_MESSAGE_ID,
  role: "assistant",
  content: WELCOME_TEXT,
  isWelcome: true,
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function createConversationId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `chat-${Date.now()}`
}

function buildHistory(messages: AiChatMessageItem[]): AiChatHistoryMessage[] {
  return messages
    .filter((message) => !message.isWelcome)
    .map((message) => ({
      role: message.role,
      content:
        message.content.length > MAX_HISTORY_CONTENT_LENGTH
          ? `${message.content.slice(0, MAX_HISTORY_CONTENT_LENGTH - 1)}…`
          : message.content,
    }))
    .slice(-MAX_HISTORY_MESSAGES)
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.message
  }
  return "Something went wrong while contacting the AI assistant. Please try again."
}

export default function AiShoppingAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<AiChatMessageItem[]>([
    WELCOME_MESSAGE,
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [failedMessage, setFailedMessage] = useState<string | null>(null)
  const [conversationId] = useState(createConversationId)

  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const panelId = "bechokino-ai-panel"
  const inputId = "bechokino-ai-input"

  useEffect(() => {
    const node = scrollRef.current
    if (!open || !node) return
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" })
  }, [messages, isLoading, errorMessage, open])

  useEffect(() => {
    if (!open) return
    textareaRef.current?.focus()

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open])

  const requestAssistantMessage = useCallback(
    async (text: string, historyMessages: AiChatMessageItem[]) => {
      setIsLoading(true)
      setErrorMessage(null)
      setFailedMessage(null)

      try {
        const response = await sendAiChatMessage({
          message: text,
          conversationId,
          history: buildHistory(historyMessages),
        })

        setMessages((previous) => [
          ...previous,
          {
            id: createId("assistant"),
            role: "assistant",
            content: response.reply,
            products: response.products,
          },
        ])
      } catch (error) {
        setErrorMessage(getErrorMessage(error))
        setFailedMessage(text)
      } finally {
        setIsLoading(false)
      }
    },
    [conversationId],
  )

  const sendMessage = () => {
    if (isLoading) return

    const text = input.trim()
    if (!text) return
    if (text.length > MAX_MESSAGE_LENGTH) {
      setErrorMessage(
        `Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`,
      )
      setFailedMessage(null)
      return
    }

    const historyBeforeMessage = messages
    const userMessage: AiChatMessageItem = {
      id: createId("user"),
      role: "user",
      content: text,
    }

    setMessages((previous) => [...previous, userMessage])
    setInput("")
    void requestAssistantMessage(text, historyBeforeMessage)
  }

  const retryLastMessage = () => {
    if (isLoading || !failedMessage) return

    let lastUserIndex = -1
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index].role === "user") {
        lastUserIndex = index
        break
      }
    }
    const historyBeforeMessage =
      lastUserIndex >= 0 ? messages.slice(0, lastUserIndex) : messages
    void requestAssistantMessage(failedMessage, historyBeforeMessage)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    sendMessage()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          id={panelId}
          role="dialog"
          aria-label="BechoKino AI Assistant"
          className="fixed bottom-20 left-3 right-3 flex h-[min(620px,calc(100dvh-6.5rem))] flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)] sm:static sm:h-[600px] sm:w-[400px] sm:max-h-[calc(100dvh-8rem)]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary-light)] text-[var(--color-primary)]"
              >
                <Bot className="size-5" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-[var(--color-text)] [font-family:var(--font-heading)]">
                  BechoKino AI Assistant
                </h2>
                <p className="truncate text-[11px] text-[var(--color-text-secondary)]">
                  Real listings • Shopping help
                </p>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI assistant"
              className={cn(
                "size-9 shrink-0 border border-transparent bg-transparent p-0 text-[var(--color-text-secondary)] shadow-none hover:bg-[var(--color-secondary)] hover:text-[var(--color-text)] hover:brightness-100",
                focusRing,
              )}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </header>

          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-label="Chat messages"
            aria-busy={isLoading}
            className="flex-1 space-y-4 overflow-y-auto bg-[var(--color-background)] px-4 py-4"
          >
            {messages.map((message) => (
              <AiChatMessage key={message.id} message={message} />
            ))}

            {isLoading && (
              <div className="flex gap-2.5" role="status" aria-live="polite">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-primary-light)] text-[var(--color-primary)]"
                >
                  <Bot className="size-4" />
                </span>
                <div className="inline-flex items-center gap-1.5 rounded-[var(--radius-lg)] rounded-tl-sm border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3.5 shadow-[var(--shadow-sm)]">
                  <span className="sr-only">
                    BechoKino AI Assistant is thinking…
                  </span>
                  <span
                    aria-hidden="true"
                    className="size-1.5 animate-bounce rounded-full bg-[var(--color-primary)] [animation-delay:-0.3s]"
                  />
                  <span
                    aria-hidden="true"
                    className="size-1.5 animate-bounce rounded-full bg-[var(--color-primary)] [animation-delay:-0.15s]"
                  />
                  <span
                    aria-hidden="true"
                    className="size-1.5 animate-bounce rounded-full bg-[var(--color-primary)]"
                  />
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="flex gap-2.5" role="alert">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-error-light)] text-[var(--color-error)]"
                >
                  <AlertCircle className="size-4" />
                </span>
                <div className="max-w-[85%] rounded-[var(--radius-lg)] rounded-tl-sm border border-[var(--color-error)] bg-[var(--color-error-light)] px-3.5 py-2.5 text-sm text-[var(--color-error)]">
                  <p className="break-words">{errorMessage}</p>
                  {failedMessage && (
                    <Button
                      type="button"
                      onClick={retryLastMessage}
                      disabled={isLoading}
                      className={cn(
                        "mt-2 h-8 rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-error)] shadow-none hover:bg-[var(--color-surface-hover)] hover:brightness-100",
                        focusRing,
                      )}
                    >
                      <RotateCw className="size-3.5" aria-hidden="true" />
                      Retry
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-[var(--color-border)] bg-[var(--color-surface)] p-3"
          >
            <label htmlFor={inputId} className="sr-only">
              Message BechoKino AI Assistant
            </label>
            <div className="flex items-end gap-2">
              <textarea
                ref={textareaRef}
                id={inputId}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={MAX_MESSAGE_LENGTH}
                rows={1}
                placeholder="Ask about a product, budget or category…"
                disabled={isLoading}
                className={cn(
                  "bk-transition max-h-28 min-h-11 flex-1 resize-none rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-background)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-focus)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-border-focus)]/20 disabled:cursor-not-allowed disabled:opacity-60",
                  focusRing,
                )}
              />
              <Button
                type="submit"
                disabled={isLoading || input.trim().length === 0}
                aria-label="Send message"
                className={cn(
                  "size-11 shrink-0 bg-[var(--color-primary)] p-0 text-[var(--color-text-inverse)] shadow-[var(--shadow-sm)] hover:bg-[var(--color-primary-hover)]",
                  focusRing,
                )}
              >
                <Send className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[var(--color-text-muted)]">
              <span>Enter to send • Shift+Enter for a new line</span>
              {input.length > 800 && (
                <span className="shrink-0">
                  {input.length}/{MAX_MESSAGE_LENGTH}
                </span>
              )}
            </div>
          </form>
        </section>
      )}

      <Button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={
          open
            ? "Close BechoKino AI Assistant"
            : "Open BechoKino AI Assistant"
        }
        className={cn(
          "h-14 rounded-[var(--radius-full)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-primary)] hover:bg-[var(--color-primary-hover)] sm:px-5",
          focusRing,
        )}
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="size-5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {open ? "Close Assistant" : "AI Shopping Assistant"}
        </span>
      </Button>
    </div>
  )
}

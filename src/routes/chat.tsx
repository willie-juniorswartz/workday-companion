import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { MessageSquareText, Send, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { generateWorkplaceReply, SUGGESTED_PROMPTS } from "@/lib/ai-chat-engine";
import {
  loadChatHistory,
  recordActivity,
  saveChatHistory,
  type ChatMessage,
} from "@/lib/workspace-store";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Workplace Chatbot — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Ask workplace questions about productivity, communication, administration, problem-solving, and professional development.",
      },
      { property: "og:title", content: "AI Workplace Chatbot — AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content:
          "Ask workplace questions about productivity, communication, administration, problem-solving, and professional development.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkplaceChatPage,
});

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function renderFormattedContent(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function WorkplaceChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [input, setInput] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(loadChatHistory());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveChatHistory(messages);
  }, [messages, hydrated]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isReplying]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isReplying) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: formatTime(),
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput("");
    setIsReplying(true);

    window.setTimeout(() => {
      const reply = generateWorkplaceReply(trimmed, nextHistory);
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: reply.content,
        category: reply.category,
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsReplying(false);
      recordActivity("chat", trimmed, `${reply.category} guidance in Workplace Chat.`);
    }, 480);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleClearChat = () => {
    setMessages([]);
    saveChatHistory([]);
    toast.success("Chat history cleared");
  };

  return (
    <div className="flex flex-1 flex-col space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
            AI Workplace Chatbot
          </h1>
          <p className="text-sm text-muted-foreground">
            Contextual guidance for productivity, communication, administration, problem-solving,
            and career growth.
          </p>
        </div>
        {messages.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearChat}
            className="rounded-xl bg-card"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Clear Chat
          </Button>
        )}
      </div>

      <div className="surface-card flex min-h-[480px] flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {!hydrated ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Loading conversation...
            </div>
          ) : messages.length === 0 ? (
            <div className="mx-auto flex max-w-2xl flex-col items-center justify-center space-y-6 py-8 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <MessageSquareText className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold text-foreground">
                  What workplace challenge can I help with today?
                </h2>
                <p className="text-sm text-muted-foreground">
                  Pick a suggested prompt below or ask your own question. You can also follow up
                  with &ldquo;give me a template&rdquo; or &ldquo;make it shorter&rdquo;.
                </p>
              </div>
              <div className="grid w-full gap-2.5 text-left sm:grid-cols-2">
                {SUGGESTED_PROMPTS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => sendMessage(item.prompt)}
                    className="rounded-xl border border-border bg-background/80 p-3.5 transition-colors hover:border-primary/50 hover:bg-primary-soft/50 cursor-pointer"
                  >
                    <span className="inline-block rounded-full bg-watermelon-soft px-2 py-0.5 text-[11px] font-medium text-watermelon-foreground">
                      {item.category}
                    </span>
                    <p className="mt-1.5 text-sm font-medium text-foreground">{item.label}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-foreground"
                    }`}
                  >
                    {msg.role === "assistant" && msg.category && (
                      <div className="mb-1.5 flex items-center gap-1.5">
                        <Sparkles className="size-3.5 text-watermelon" aria-hidden="true" />
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {msg.category}
                        </span>
                      </div>
                    )}
                    <p className="whitespace-pre-line">
                      {msg.role === "assistant" ? renderFormattedContent(msg.content) : msg.content}
                    </p>
                    <p
                      className={`mt-2 text-[11px] ${
                        msg.role === "user"
                          ? "text-primary-foreground/75"
                          : "text-muted-foreground"
                      }`}
                    >
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              ))}

              {isReplying && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl border border-border bg-background px-4 py-3">
                    <span className="typing-dot size-2 rounded-full bg-primary" />
                    <span className="typing-dot size-2 rounded-full bg-primary [animation-delay:160ms]" />
                    <span className="typing-dot size-2 rounded-full bg-watermelon [animation-delay:320ms]" />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </>
          )}
        </div>

        <div className="border-t border-border bg-secondary/40 p-4">
          {messages.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.slice(0, 3).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => sendMessage(item.prompt)}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
            <Input
              aria-label="Ask a workplace question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about prioritization, stakeholder updates, meeting agendas, or career growth..."
              className="h-11 rounded-xl bg-card"
            />
            <Button
              type="submit"
              disabled={isReplying || !input.trim()}
              size="lg"
              className="h-11 rounded-xl px-5"
            >
              <Send className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
import { useState, useRef, useEffect, FormEvent, KeyboardEvent } from "react";
import type { Message, ContentBlock } from "../lib/types";

interface ChatPanelProps {
  messages: Message[];
  isStreaming: boolean;
  error: string | null;
  onSendMessage: (text: string) => void;
  onStopStream: () => void;
}

function renderContentBlock(block: ContentBlock, index: number) {
  switch (block.type) {
    case "text":
      return (
        <div key={index} className="whitespace-pre-wrap">
          {block.text}
        </div>
      );
    case "tool_use":
      return (
        <div
          key={index}
          className="mt-3 rounded-xl border border-ink-900/10 bg-surface-secondary overflow-hidden"
        >
          <div className="flex items-center gap-2 px-3 py-2 border-b border-ink-900/10 bg-surface-tertiary">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-accent" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span className="text-xs font-medium text-ink-700">{block.name}</span>
          </div>
          <pre className="p-3 text-xs text-ink-600 overflow-x-auto font-mono">
            {JSON.stringify(block.input, null, 2)}
          </pre>
        </div>
      );
    case "tool_result":
      return (
        <div
          key={index}
          className="mt-3 rounded-xl border border-ink-900/10 bg-surface-secondary overflow-hidden"
        >
          <div className="flex items-center gap-2 px-3 py-2 border-b border-ink-900/10 bg-success-light">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-success" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12l4 4L19 6" />
            </svg>
            <span className="text-xs font-medium text-success">Result</span>
          </div>
          <pre className="p-3 text-xs text-ink-600 overflow-x-auto max-h-40 overflow-y-auto font-mono">
            {block.content}
          </pre>
        </div>
      );
    default:
      return null;
  }
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`max-w-[85%] px-4 py-3 rounded-2xl ${
          isUser
            ? "bg-accent text-white"
            : "bg-surface text-ink-800 border border-ink-900/10 shadow-soft"
        }`}
      >
        {message.content.map((block, i) => renderContentBlock(block, i))}
      </div>
    </div>
  );
}

export function ChatPanel({
  messages,
  isStreaming,
  error,
  onSendMessage,
  onStopStream,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 252)}px`;
    }
  }, [input]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isStreaming) {
      onSendMessage(input.trim());
      setInput("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-8 pb-40 pt-6">
        <div className="mx-auto max-w-3xl">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent text-3xl mb-4">
                ✈
              </div>
              <div className="text-lg font-medium text-ink-700">No messages yet</div>
              <p className="mt-2 text-sm text-muted">
                Start a conversation with Claude
              </p>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <MessageBubble key={i} message={msg} />
              ))}
            </>
          )}

          {/* Streaming indicator with shimmer */}
          {isStreaming && (
            <div className="flex justify-start mb-4">
              <div className="bg-surface text-ink-800 border border-ink-900/10 shadow-soft px-4 py-3 rounded-2xl">
                <div className="flex flex-col gap-2">
                  <div className="relative h-3 w-48 overflow-hidden rounded-full bg-ink-900/10">
                    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-ink-900/20 to-transparent animate-shimmer" />
                  </div>
                  <div className="relative h-3 w-64 overflow-hidden rounded-full bg-ink-900/10">
                    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-ink-900/20 to-transparent animate-shimmer" />
                  </div>
                  <div className="relative h-3 w-32 overflow-hidden rounded-full bg-ink-900/10">
                    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-ink-900/20 to-transparent animate-shimmer" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error display */}
          {error && (
            <div className="rounded-xl border border-error/20 bg-error-light px-4 py-3 mb-4">
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-error" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4M12 16h.01" />
                </svg>
                <span className="text-sm text-error">{error}</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Fixed bottom input area */}
      <section className="fixed bottom-0 right-0 left-[280px] bg-gradient-to-t from-surface-cream via-surface-cream to-transparent pb-6 px-8 pt-8">
        <div className="mx-auto flex w-full max-w-3xl items-end gap-3 rounded-2xl border border-ink-900/10 bg-surface px-4 py-3 shadow-card">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe what you want Claude to handle..."
            className="flex-1 resize-none bg-transparent py-1.5 text-sm text-ink-800 placeholder:text-muted focus:outline-none"
            rows={1}
            disabled={isStreaming}
          />
          <button
            type="button"
            onClick={isStreaming ? onStopStream : () => handleSubmit({ preventDefault: () => {} } as FormEvent)}
            disabled={!isStreaming && !input.trim()}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
              isStreaming
                ? "bg-error text-white hover:bg-error/90"
                : "bg-accent text-white hover:bg-accent-hover disabled:bg-ink-400 disabled:cursor-not-allowed"
            }`}
            aria-label={isStreaming ? "Stop" : "Send"}
          >
            {isStreaming ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path d="M3.4 20.6 21 12 3.4 3.4l2.8 7.2L16 12l-9.8 1.4-2.8 7.2Z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

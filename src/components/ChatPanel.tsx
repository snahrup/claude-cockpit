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
          className="mt-2 p-2 bg-neutral-800 rounded border border-neutral-700 text-sm"
        >
          <div className="text-amber-500 font-mono text-xs mb-1">
            Tool: {block.name}
          </div>
          <pre className="text-neutral-400 overflow-x-auto text-xs">
            {JSON.stringify(block.input, null, 2)}
          </pre>
        </div>
      );
    case "tool_result":
      return (
        <div
          key={index}
          className="mt-2 p-2 bg-neutral-800 rounded border border-neutral-700 text-sm"
        >
          <div className="text-green-500 font-mono text-xs mb-1">
            Result
          </div>
          <pre className="text-neutral-400 overflow-x-auto text-xs max-h-40 overflow-y-auto">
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
        className={`max-w-[85%] px-4 py-3 rounded-lg ${
          isUser
            ? "bg-amber-600 text-white"
            : "bg-neutral-800 text-neutral-100 border border-neutral-700"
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
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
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
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-neutral-500">
            <div className="text-center">
              <div className="text-4xl mb-4">✈️</div>
              <div className="text-lg font-medium">Welcome to Claude Cockpit</div>
              <div className="text-sm mt-2">
                Start a conversation or select a working directory
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <MessageBubble key={i} message={msg} />
            ))}
          </>
        )}

        {isStreaming && (
          <div className="flex items-center text-neutral-400 text-sm">
            <div className="animate-pulse mr-2">●</div>
            Claude is thinking...
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-900/30 border border-red-700 rounded text-red-300 text-sm">
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-neutral-700 p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Claude... (Shift+Enter for new line)"
            className="flex-1 bg-neutral-800 text-neutral-100 rounded-lg px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-amber-600 border border-neutral-700"
            rows={1}
            disabled={isStreaming}
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={onStopStream}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-neutral-700 disabled:text-neutral-500 text-white rounded-lg transition-colors"
            >
              Send
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

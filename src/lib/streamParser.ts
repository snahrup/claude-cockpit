import type { StreamEvent, Message, ContentBlock, TextContent } from "./types";

/**
 * Parses a line of JSON from the Claude CLI stream output
 */
export function parseStreamLine(line: string): StreamEvent | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed) as StreamEvent;
  } catch {
    // Not valid JSON, could be a log line or other output
    console.debug("Non-JSON line:", trimmed);
    return null;
  }
}

/**
 * Manages message state from stream events
 */
export class MessageAccumulator {
  private messages: Message[] = [];
  private currentMessage: Message | null = null;
  private currentContentBlocks: ContentBlock[] = [];
  private sessionId: string | null = null;
  private model: string | null = null;

  getMessages(): Message[] {
    const result = [...this.messages];
    if (this.currentMessage) {
      result.push({
        ...this.currentMessage,
        content: [...this.currentContentBlocks],
      });
    }
    return result;
  }

  getSessionId(): string | null {
    return this.sessionId;
  }

  getModel(): string | null {
    return this.model;
  }

  getCurrentText(): string {
    const textBlocks = this.currentContentBlocks.filter(
      (b): b is TextContent => b.type === "text"
    );
    return textBlocks.map((b) => b.text).join("");
  }

  addUserMessage(text: string): void {
    this.messages.push({
      role: "user",
      content: [{ type: "text", text }],
      timestamp: Date.now(),
    });
  }

  processEvent(event: StreamEvent): void {
    switch (event.type) {
      case "system":
        // Handle system events - check subtype for init
        if ((event as any).subtype === "init") {
          this.sessionId = (event as any).session_id;
          this.model = (event as any).model;
        }
        break;

      case "init":
        this.sessionId = event.session_id;
        this.model = event.model;
        break;

      case "assistant":
        // CLI sends assistant message with message object containing content array
        const assistantEvent = event as any;
        const messageContent: ContentBlock[] = [];

        if (assistantEvent.message && assistantEvent.message.content) {
          for (const block of assistantEvent.message.content) {
            if (block.type === "text") {
              messageContent.push({ type: "text", text: block.text });
            } else if (block.type === "tool_use") {
              messageContent.push({
                type: "tool_use",
                id: block.id,
                name: block.name,
                input: block.input,
              });
            }
          }
        }

        if (messageContent.length > 0) {
          this.messages.push({
            role: "assistant",
            content: messageContent,
            timestamp: Date.now(),
          });
        }
        break;

      case "message_start":
        this.currentMessage = {
          role: event.role,
          content: [],
          timestamp: Date.now(),
        };
        this.currentContentBlocks = [];
        break;

      case "content_block_start":
        if (event.content_block) {
          this.currentContentBlocks[event.index] = event.content_block;
        }
        break;

      case "content_block_delta":
        if (event.delta.type === "text_delta") {
          const block = this.currentContentBlocks[event.index];
          if (block && block.type === "text") {
            block.text += event.delta.text;
          } else {
            this.currentContentBlocks[event.index] = {
              type: "text",
              text: event.delta.text,
            };
          }
        }
        break;

      case "content_block_stop":
        // Content block finalized, no action needed
        break;

      case "message_stop":
        if (this.currentMessage) {
          this.messages.push({
            ...this.currentMessage,
            content: [...this.currentContentBlocks],
          });
          this.currentMessage = null;
          this.currentContentBlocks = [];
        }
        break;

      case "result":
        // Could track cost/duration here
        break;

      case "error":
        console.error("Stream error:", event.error.message);
        break;

      default:
        // Unhandled event type - ignore
    }
  }

  reset(): void {
    this.messages = [];
    this.currentMessage = null;
    this.currentContentBlocks = [];
  }
}

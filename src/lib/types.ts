// Claude CLI JSON stream types

export type MessageRole = "user" | "assistant";

export interface TextContent {
  type: "text";
  text: string;
}

export interface ToolUseContent {
  type: "tool_use";
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface ToolResultContent {
  type: "tool_result";
  tool_use_id: string;
  content: string;
}

export type ContentBlock = TextContent | ToolUseContent | ToolResultContent;

export interface Message {
  role: MessageRole;
  content: ContentBlock[];
  timestamp?: number;
}

// Claude CLI stream-json event types
export interface InitEvent {
  type: "init";
  session_id: string;
  model: string;
}

export interface MessageStartEvent {
  type: "message_start";
  role: MessageRole;
}

export interface ContentBlockStartEvent {
  type: "content_block_start";
  index: number;
  content_block: ContentBlock;
}

export interface ContentBlockDeltaEvent {
  type: "content_block_delta";
  index: number;
  delta: {
    type: "text_delta";
    text: string;
  };
}

export interface ContentBlockStopEvent {
  type: "content_block_stop";
  index: number;
}

export interface MessageStopEvent {
  type: "message_stop";
}

export interface ToolUseEvent {
  type: "tool_use";
  name: string;
  id: string;
  input: Record<string, unknown>;
}

export interface ToolResultEvent {
  type: "tool_result";
  tool_use_id: string;
  content: string;
}

export interface ResultEvent {
  type: "result";
  session_id: string;
  cost_usd?: number;
  duration_ms?: number;
  is_error?: boolean;
}

export interface ErrorEvent {
  type: "error";
  error: {
    message: string;
  };
}

export type StreamEvent =
  | InitEvent
  | MessageStartEvent
  | ContentBlockStartEvent
  | ContentBlockDeltaEvent
  | ContentBlockStopEvent
  | MessageStopEvent
  | ToolUseEvent
  | ToolResultEvent
  | ResultEvent
  | ErrorEvent
  | SystemEvent;

export interface SystemEvent {
  type: "system";
  subtype?: string;
  message?: string;
  level?: string;
  [key: string]: unknown;
}

// App state types
export interface Session {
  id: string;
  startedAt: number;
  lastActiveAt: number;
  workingDirectory: string;
  model: string;
  messageCount: number;
}

export interface AppState {
  currentSession: Session | null;
  sessions: Session[];
  workingDirectory: string;
  model: string;
  mcpServers: McpServer[];
}

export interface McpServer {
  name: string;
  status: "connected" | "disconnected" | "error";
}

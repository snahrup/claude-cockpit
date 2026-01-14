import { useState, useCallback, useRef, useEffect } from "react";
import { Command, Child } from "@tauri-apps/plugin-shell";
import { MessageAccumulator, parseStreamLine } from "../lib/streamParser";
import type { Message } from "../lib/types";

interface UseClaudeStreamOptions {
  workingDirectory: string;
  model: string;
  sessionId?: string;
}

interface UseClaudeStreamReturn {
  messages: Message[];
  isStreaming: boolean;
  sessionId: string | null;
  error: string | null;
  sendMessage: (text: string) => Promise<void>;
  stopStream: () => void;
  clearMessages: () => void;
}

export function useClaudeStream(
  options: UseClaudeStreamOptions
): UseClaudeStreamReturn {
  const { workingDirectory, model, sessionId: resumeSessionId } = options;
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const accumulatorRef = useRef(new MessageAccumulator());
  const childRef = useRef<Child | null>(null);
  const abortedRef = useRef(false);
  const lineBufferRef = useRef("");

  // Track if we have already initialized the directory for this session
  const dirInitializedRef = useRef(false);

  const updateMessages = useCallback(() => {
    setMessages(accumulatorRef.current.getMessages());
  }, []);

  const processLine = useCallback((line: string) => {
    const event = parseStreamLine(line);
    if (event) {
      accumulatorRef.current.processEvent(event);

      if (event.type === "system" && (event as any).subtype === "init") {
        setSessionId((event as any).session_id);
      } else if (event.type === "init") {
        setSessionId((event as any).session_id);
      }

      updateMessages();
    }
  }, [updateMessages]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (isStreaming) return;

      setError(null);
      setIsStreaming(true);
      abortedRef.current = false;
      lineBufferRef.current = "";

      accumulatorRef.current.addUserMessage(text);
      updateMessages();

      // FIXED: --verbose is REQUIRED for stream-json to work
      const args: string[] = [
        "--output-format",
        "stream-json",
        "--verbose",
      ];

      // OPTIMIZATION: Only add directory if we are NOT resuming an existing session.
      // If we have a sessionId, Claude already knows about the directory.
      const hasSession = sessionId || resumeSessionId;

      if (workingDirectory && !hasSession && !dirInitializedRef.current) {
         args.push("--add-dir", workingDirectory);
         dirInitializedRef.current = true;
      }

      if (model) {
        args.push("--model", model);
      }

      if (sessionId) {
        args.push("--resume", sessionId);
      } else if (resumeSessionId) {
        args.push("--resume", resumeSessionId);
      }

      args.push(text);

      try {
        const command = Command.create("claude", args, {
          cwd: workingDirectory || undefined
        });

        const processComplete = new Promise<{ code: number | null; error?: string }>((resolve) => {
          command.stdout.on("data", (data: string) => {
            if (abortedRef.current) return;
            lineBufferRef.current += data;
            const lines = lineBufferRef.current.split('\n');
            lineBufferRef.current = lines.pop() || "";
            for (const line of lines) {
              if (line.trim()) processLine(line);
            }
          });

          command.stderr.on("data", (data: string) => {
            console.debug("Claude stderr:", data);

            // Auto-handle stale sessions
            if (data.includes("No conversation found with session ID")) {
              console.warn("Detected stale session ID. Clearing session state.");
              setSessionId(null);
            }
          });

          command.on("close", (data) => {
            if (lineBufferRef.current.trim()) {
              processLine(lineBufferRef.current);
              lineBufferRef.current = "";
            }
            resolve({ code: data.code });
          });

          command.on("error", (err) => {
            resolve({ code: -1, error: String(err) });
          });
        });

        const child = await command.spawn();
        childRef.current = child;

        const result = await processComplete;

        childRef.current = null;
        setIsStreaming(false);

        if (result.error) {
          setError(`Claude error: ${result.error}`);
        } else if (result.code !== 0 && !abortedRef.current) {
          // If we had a stale session, provide a helpful error message
          if (sessionId && !resumeSessionId) {
             setError("Session expired or invalid. Please try sending your message again to start a new session.");
             setSessionId(null);
          } else {
             setError(`Claude exited with code ${result.code}`);
          }
        }
      } catch (err) {
        childRef.current = null;
        setIsStreaming(false);
        setError(`Failed to run claude: ${err}`);
      }
    },
    [isStreaming, workingDirectory, model, sessionId, resumeSessionId, updateMessages, processLine]
  );

  const stopStream = useCallback(() => {
    abortedRef.current = true;
    if (childRef.current) {
      childRef.current.kill();
      childRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const clearMessages = useCallback(() => {
    accumulatorRef.current.reset();
    setMessages([]);
    setSessionId(null);
    dirInitializedRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      abortedRef.current = true;
      if (childRef.current) {
        childRef.current.kill();
      }
    };
  }, []);

  return {
    messages,
    isStreaming,
    sessionId,
    error,
    sendMessage,
    stopStream,
    clearMessages,
  };
}

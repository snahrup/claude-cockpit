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

  const updateMessages = useCallback(() => {
    setMessages(accumulatorRef.current.getMessages());
  }, []);

  const processLine = useCallback((line: string) => {
    const event = parseStreamLine(line);
    if (event) {
      accumulatorRef.current.processEvent(event);

      // Check for session init
      if (event.type === "system" && (event as any).subtype === "init") {
        setSessionId((event as any).session_id);
      } else if (event.type === "init") {
        setSessionId((event as any).session_id);
      }

      // Update UI after each event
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

      // Add user message immediately
      accumulatorRef.current.addUserMessage(text);
      updateMessages();

      // Build claude command args
      const args: string[] = [
        "--output-format",
        "stream-json",
        "--verbose",
      ];

      // Add directory access
      if (workingDirectory) {
        args.push("--add-dir", workingDirectory);
      }

      // Add model selection
      if (model) {
        args.push("--model", model);
      }

      // Resume session if we have one
      if (sessionId) {
        args.push("--resume", sessionId);
      } else if (resumeSessionId) {
        args.push("--resume", resumeSessionId);
      }

      // Add the prompt as positional argument
      args.push(text);

      try {
        const command = Command.create("claude", args, {
          cwd: workingDirectory || undefined
        });

        // Create a promise that resolves when process completes
        const processComplete = new Promise<{ code: number | null; error?: string }>((resolve) => {
          // Listen to stdout for streaming data
          command.stdout.on("data", (data: string) => {
            if (abortedRef.current) return;

            // Buffer partial lines and process complete lines
            lineBufferRef.current += data;
            const lines = lineBufferRef.current.split('\n');

            // Keep the last partial line in the buffer
            lineBufferRef.current = lines.pop() || "";

            // Process complete lines
            for (const line of lines) {
              if (line.trim()) {
                processLine(line);
              }
            }
          });

          // Listen to stderr
          command.stderr.on("data", (data: string) => {
            console.debug("Claude stderr:", data);
          });

          // Handle process close
          command.on("close", (data) => {
            // Process any remaining buffered data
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

        // Spawn the process
        const child = await command.spawn();
        childRef.current = child;

        // Wait for process to complete
        const result = await processComplete;

        childRef.current = null;
        setIsStreaming(false);

        if (result.error) {
          setError(`Claude error: ${result.error}`);
        } else if (result.code !== 0 && !abortedRef.current) {
          setError(`Claude exited with code ${result.code}`);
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
  }, []);

  // Cleanup on unmount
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

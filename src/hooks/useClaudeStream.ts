import { useState, useCallback, useRef, useEffect } from "react";
import { Command, Child } from "@tauri-apps/plugin-shell";
import { writeTextFile, BaseDirectory } from "@tauri-apps/plugin-fs";
import { MessageAccumulator, parseStreamLine } from "../lib/streamParser";
import type { Message } from "../lib/types";

// Debug logging to file so we can see what's happening
const LOG_FILE = "claude-cockpit-debug.log";
let logBuffer: string[] = [];

async function debugLog(message: string) {
  const timestamp = new Date().toISOString();
  const logLine = `[${timestamp}] ${message}`;
  console.log(logLine);
  logBuffer.push(logLine);

  // Write to file every time (for real-time debugging)
  try {
    await writeTextFile(LOG_FILE, logBuffer.join("\n"), { baseDir: BaseDirectory.Temp });
  } catch (e) {
    console.error("Failed to write log:", e);
  }
}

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
  // This prevents re-indexing the entire codebase on every message
  const dirInitializedRef = useRef(false);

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
      debugLog(`=== sendMessage called ===`);
      debugLog(`Message: "${text.substring(0, 100)}..."`);
      debugLog(`isStreaming: ${isStreaming}, sessionId: ${sessionId}, resumeSessionId: ${resumeSessionId}`);

      if (isStreaming) {
        debugLog("BLOCKED: Already streaming");
        return;
      }

      setError(null);
      setIsStreaming(true);
      abortedRef.current = false;
      lineBufferRef.current = "";

      // Add user message immediately
      accumulatorRef.current.addUserMessage(text);
      updateMessages();

      // Build claude command args
      // REMOVED: --verbose (causes buffer bloat and slowdowns)
      const args: string[] = [
        "--output-format",
        "stream-json",
      ];

      // CRITICAL OPTIMIZATION: Only add directory context if:
      // 1. We haven't initialized it yet in this React lifecycle
      // 2. AND we aren't resuming an existing session (which already has context)
      // This prevents re-indexing the entire codebase on every message.
      const shouldAddDir = workingDirectory && !dirInitializedRef.current && !resumeSessionId && !sessionId;
      debugLog(`shouldAddDir: ${shouldAddDir} (workDir: ${!!workingDirectory}, dirInit: ${dirInitializedRef.current})`);

      if (shouldAddDir) {
        args.push("--add-dir", workingDirectory);
        dirInitializedRef.current = true;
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

      debugLog(`Spawning claude with args: ${JSON.stringify(args)}`);

      try {
        const command = Command.create("claude", args, {
          cwd: workingDirectory || undefined
        });

        // Create a promise that resolves when process completes
        const startTime = Date.now();
        const processComplete = new Promise<{ code: number | null; error?: string }>((resolve) => {
          // Listen to stdout for streaming data
          command.stdout.on("data", (data: string) => {
            const elapsed = Date.now() - startTime;
            debugLog(`[+${elapsed}ms] STDOUT received: ${data.length} bytes`);
            debugLog(`[+${elapsed}ms] STDOUT preview: ${data.substring(0, 200).replace(/\n/g, '\\n')}...`);

            if (abortedRef.current) {
              debugLog(`[+${elapsed}ms] STDOUT ignored (aborted)`);
              return;
            }

            // Buffer partial lines and process complete lines
            lineBufferRef.current += data;
            const lines = lineBufferRef.current.split('\n');

            // Keep the last partial line in the buffer
            lineBufferRef.current = lines.pop() || "";

            debugLog(`[+${elapsed}ms] Processing ${lines.length} complete lines, buffer has ${lineBufferRef.current.length} bytes remaining`);

            // Process complete lines
            for (const line of lines) {
              if (line.trim()) {
                processLine(line);
              }
            }
          });

          // Listen to stderr
          command.stderr.on("data", (data: string) => {
            const elapsed = Date.now() - startTime;
            debugLog(`[+${elapsed}ms] STDERR: ${data}`);
          });

          // Handle process close
          command.on("close", (data) => {
            const elapsed = Date.now() - startTime;
            debugLog(`[+${elapsed}ms] PROCESS CLOSED with code: ${data.code}`);

            // Process any remaining buffered data
            if (lineBufferRef.current.trim()) {
              debugLog(`[+${elapsed}ms] Processing remaining buffer: ${lineBufferRef.current.length} bytes`);
              processLine(lineBufferRef.current);
              lineBufferRef.current = "";
            }
            resolve({ code: data.code });
          });

          command.on("error", (err) => {
            const elapsed = Date.now() - startTime;
            debugLog(`[+${elapsed}ms] PROCESS ERROR: ${err}`);
            resolve({ code: -1, error: String(err) });
          });
        });

        // Spawn the process
        debugLog(`Spawning process now...`);
        const child = await command.spawn();
        childRef.current = child;
        debugLog(`Process spawned successfully, PID: ${child.pid}`);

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
    dirInitializedRef.current = false; // Reset so next session re-adds directory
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

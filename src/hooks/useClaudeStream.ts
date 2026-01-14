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

  const updateMessages = useCallback(() => {
    setMessages(accumulatorRef.current.getMessages());
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (isStreaming) return;

      setError(null);
      setIsStreaming(true);
      abortedRef.current = false;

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

      // Add the prompt
      args.push("--print", "--prompt", text);

      try {
        const command = Command.create("claude", args);

        command.stdout.on("data", (line: string) => {
          if (abortedRef.current) return;

          const event = parseStreamLine(line);
          if (event) {
            accumulatorRef.current.processEvent(event);

            // Update session ID if we get it
            if (event.type === "init" && event.session_id) {
              setSessionId(event.session_id);
            }

            updateMessages();
          }
        });

        command.stderr.on("data", (line: string) => {
          console.debug("claude stderr:", line);
        });

        command.on("close", (data) => {
          setIsStreaming(false);
          if (data.code !== 0 && !abortedRef.current) {
            setError(`Claude exited with code ${data.code}`);
          }
        });

        command.on("error", (err) => {
          setIsStreaming(false);
          setError(`Error: ${err}`);
        });

        const child = await command.spawn();
        childRef.current = child;
      } catch (err) {
        setIsStreaming(false);
        setError(`Failed to spawn claude: ${err}`);
      }
    },
    [isStreaming, workingDirectory, model, sessionId, resumeSessionId, updateMessages]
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

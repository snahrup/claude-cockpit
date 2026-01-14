import { useState, useCallback, useEffect } from "react";
import { ChatPanel } from "./components/ChatPanel";
import { DirectoryPicker } from "./components/DirectoryPicker";
import { ModelSelector } from "./components/ModelSelector";
import { McpStatus } from "./components/McpStatus";
import { SessionPicker } from "./components/SessionPicker";
import { useClaudeStream } from "./hooks/useClaudeStream";
import { useSession } from "./hooks/useSession";
import type { McpServer } from "./lib/types";

function App() {
  const [workingDirectory, setWorkingDirectory] = useState("");
  const [model, setModel] = useState("sonnet");
  const [mcpServers] = useState<McpServer[]>([]);
  const [resumeSessionId, setResumeSessionId] = useState<string | undefined>();

  const {
    sessions,
    recentDirectories,
    saveSession,
    deleteSession,
    addRecentDirectory,
    isLoading: isSessionLoading,
  } = useSession();

  const {
    messages,
    isStreaming,
    sessionId,
    error,
    sendMessage,
    stopStream,
    clearMessages,
  } = useClaudeStream({
    workingDirectory,
    model,
    sessionId: resumeSessionId,
  });

  // Save session when we get a new session ID
  useEffect(() => {
    if (sessionId) {
      saveSession({
        id: sessionId,
        workingDirectory,
        model,
        messageCount: messages.length,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const handleSelectDirectory = useCallback(
    (path: string) => {
      setWorkingDirectory(path);
      addRecentDirectory(path);
    },
    [addRecentDirectory]
  );

  const handleSelectSession = useCallback((id: string) => {
    const session = sessions.find((s) => s.id === id);
    if (session) {
      setResumeSessionId(id);
      setWorkingDirectory(session.workingDirectory);
      setModel(session.model);
      clearMessages();
    }
  }, [sessions, clearMessages]);

  const handleNewSession = useCallback(() => {
    setResumeSessionId(undefined);
    clearMessages();
  }, [clearMessages]);

  const handleDeleteSession = useCallback(
    (id: string) => {
      deleteSession(id);
      if (resumeSessionId === id) {
        handleNewSession();
      }
    },
    [deleteSession, resumeSessionId, handleNewSession]
  );

  if (isSessionLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-neutral-900 text-neutral-400">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-neutral-900">
      {/* Sidebar */}
      <div className="w-72 border-r border-neutral-700 flex flex-col bg-neutral-900/50">
        {/* Logo / Title */}
        <div className="p-4 border-b border-neutral-700">
          <h1 className="text-lg font-semibold text-neutral-100 flex items-center gap-2">
            <span>✈️</span>
            <span>Claude Cockpit</span>
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Your unified Claude interface
          </p>
        </div>

        {/* Controls */}
        <div className="flex-1 overflow-y-auto">
          <DirectoryPicker
            currentDirectory={workingDirectory}
            recentDirectories={recentDirectories}
            onSelectDirectory={handleSelectDirectory}
          />

          <ModelSelector
            currentModel={model}
            onSelectModel={setModel}
            disabled={isStreaming}
          />

          <McpStatus servers={mcpServers} />

          <SessionPicker
            sessions={sessions}
            currentSessionId={sessionId || resumeSessionId || null}
            onSelectSession={handleSelectSession}
            onDeleteSession={handleDeleteSession}
            onNewSession={handleNewSession}
          />
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-neutral-700 text-center">
          <div className="text-xs text-neutral-600">
            {sessionId ? (
              <span className="text-green-500">● Connected</span>
            ) : (
              <span className="text-neutral-500">● Ready</span>
            )}
            {model && (
              <span className="ml-2 text-neutral-500">
                Model: {model}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        <ChatPanel
          messages={messages}
          isStreaming={isStreaming}
          error={error}
          onSendMessage={sendMessage}
          onStopStream={stopStream}
        />
      </div>
    </div>
  );
}

export default App;

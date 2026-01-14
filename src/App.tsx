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
      <div className="h-screen flex items-center justify-center bg-surface-cream text-muted">
        <div className="flex flex-col items-center gap-3">
          <div className="relative h-3 w-32 overflow-hidden rounded-full bg-ink-900/10">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-ink-900/20 to-transparent animate-shimmer" />
          </div>
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-surface">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 flex h-full w-[280px] flex-col border-r border-ink-900/5 bg-surface-cream">
        {/* Logo / Title - draggable area for window */}
        <div
          className="flex items-center gap-3 px-4 py-4 border-b border-ink-900/10"
          style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white text-lg">
            ✈
          </div>
          <div>
            <h1 className="text-sm font-semibold text-ink-800">Claude Cockpit</h1>
            <p className="text-xs text-muted">Your unified Claude interface</p>
          </div>
        </div>

        {/* New Task Button */}
        <div className="px-4 py-3">
          <button
            onClick={handleNewSession}
            className="w-full rounded-xl border border-ink-900/10 bg-surface px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-surface-tertiary hover:border-ink-900/20 transition-colors"
          >
            + New Task
          </button>
        </div>

        {/* Controls */}
        <div className="flex-1 overflow-y-auto px-4 space-y-1">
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

        {/* Footer Status */}
        <div className="px-4 py-3 border-t border-ink-900/10">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              {sessionId ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                  </span>
                  <span className="text-success">Connected</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-muted-light"></span>
                  <span className="text-muted">Ready</span>
                </>
              )}
            </div>
            {model && (
              <span className="text-muted capitalize">{model}</span>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex flex-1 flex-col ml-[280px] bg-surface-cream">
        {/* Title Bar */}
        <div
          className="flex items-center justify-center h-12 border-b border-ink-900/10 bg-surface-cream select-none"
          style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
        >
          <span className="text-sm font-medium text-ink-700">
            {workingDirectory ? workingDirectory.split(/[\\/]/).pop() : "Claude Cockpit"}
          </span>
        </div>

        {/* Chat Area */}
        <ChatPanel
          messages={messages}
          isStreaming={isStreaming}
          error={error}
          onSendMessage={sendMessage}
          onStopStream={stopStream}
        />
      </main>
    </div>
  );
}

export default App;

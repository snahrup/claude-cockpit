import type { Session } from "../lib/types";

interface SessionPickerProps {
  sessions: Session[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onNewSession: () => void;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: "short" });
  } else {
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  }
}

export function SessionPicker({
  sessions,
  currentSessionId,
  onSelectSession,
  onDeleteSession,
}: SessionPickerProps) {
  return (
    <div className="py-2">
      <div className="flex items-center gap-2 mb-2 px-1">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span className="text-xs font-medium text-ink-600">
          Sessions
        </span>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-xl border border-ink-900/5 bg-surface px-4 py-5 text-center text-xs text-muted">
          No sessions yet. Start by sending a prompt.
        </div>
      ) : (
        <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
          {sessions.map((session) => {
            const isActive = session.id === currentSessionId;
            return (
              <div
                key={session.id}
                className={`group cursor-pointer rounded-xl border px-3 py-2.5 transition-colors ${
                  isActive
                    ? "border-accent/30 bg-accent-subtle"
                    : "border-ink-900/5 bg-surface hover:bg-surface-tertiary"
                }`}
                onClick={() => onSelectSession(session.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectSession(session.id);
                  }
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className={`text-xs font-medium truncate ${isActive ? "text-accent" : "text-ink-800"}`}>
                      {session.workingDirectory
                        ? session.workingDirectory.split(/[/\\]/).pop()
                        : "No directory"}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-xs text-muted">
                      <span>{formatDate(session.lastActiveAt)}</span>
                      <span className="text-ink-400">•</span>
                      <span>{session.messageCount} msgs</span>
                      <span className="text-ink-400">•</span>
                      <span className="capitalize">{session.model}</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full text-ink-500 hover:bg-ink-900/10 hover:text-error transition-all"
                    title="Delete session"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

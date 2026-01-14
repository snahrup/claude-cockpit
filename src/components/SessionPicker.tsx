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
  onNewSession,
}: SessionPickerProps) {
  return (
    <div className="p-3 border-b border-neutral-700">
      <div className="flex items-center justify-between mb-2">
        <span className="text-neutral-400 text-xs uppercase tracking-wider">
          Sessions
        </span>
        <button
          onClick={onNewSession}
          className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs transition-colors"
        >
          + New
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="text-neutral-500 text-sm">No recent sessions</div>
      ) : (
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                session.id === currentSessionId
                  ? "bg-amber-600/20 border border-amber-600/50"
                  : "bg-neutral-800 hover:bg-neutral-700"
              }`}
              onClick={() => onSelectSession(session.id)}
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm text-neutral-200 truncate">
                  {session.workingDirectory
                    ? session.workingDirectory.split(/[/\\]/).pop()
                    : "No directory"}
                </div>
                <div className="text-xs text-neutral-500 flex items-center gap-2">
                  <span>{formatDate(session.lastActiveAt)}</span>
                  <span>•</span>
                  <span>{session.messageCount} messages</span>
                  <span>•</span>
                  <span className="capitalize">{session.model}</span>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSession(session.id);
                }}
                className="ml-2 p-1 text-neutral-500 hover:text-red-400 transition-colors"
                title="Delete session"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import type { McpServer } from "../lib/types";

interface McpStatusProps {
  servers: McpServer[];
}

function StatusBadge({ status }: { status: McpServer["status"] }) {
  const config = {
    connected: { color: "bg-success", ping: true },
    disconnected: { color: "bg-muted-light", ping: false },
    error: { color: "bg-error", ping: false },
  };

  const { color, ping } = config[status];

  return (
    <span className="relative flex h-2 w-2">
      {ping && (
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${color} opacity-75`} />
      )}
      <span className={`relative inline-flex rounded-full h-2 w-2 ${color}`} />
    </span>
  );
}

export function McpStatus({ servers }: McpStatusProps) {
  if (servers.length === 0) {
    return (
      <div className="py-2">
        <div className="flex items-center gap-2 mb-2 px-1">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
            <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
            <line x1="6" y1="6" x2="6.01" y2="6" />
            <line x1="6" y1="18" x2="6.01" y2="18" />
          </svg>
          <span className="text-xs font-medium text-ink-600">
            MCP Servers
          </span>
        </div>
        <div className="rounded-xl border border-ink-900/5 bg-surface px-3 py-2.5 text-xs text-muted">
          No MCP servers configured
        </div>
      </div>
    );
  }

  const connectedCount = servers.filter((s) => s.status === "connected").length;

  return (
    <div className="py-2">
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
            <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
            <line x1="6" y1="6" x2="6.01" y2="6" />
            <line x1="6" y1="18" x2="6.01" y2="18" />
          </svg>
          <span className="text-xs font-medium text-ink-600">
            MCP Servers
          </span>
        </div>
        <span className="text-xs text-muted">
          {connectedCount}/{servers.length}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {servers.map((server) => (
          <div
            key={server.name}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface border border-ink-900/10 text-xs"
          >
            <StatusBadge status={server.status} />
            <span className="text-ink-700">{server.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

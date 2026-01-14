import type { McpServer } from "../lib/types";

interface McpStatusProps {
  servers: McpServer[];
}

function StatusBadge({ status }: { status: McpServer["status"] }) {
  const colors = {
    connected: "bg-green-500",
    disconnected: "bg-neutral-500",
    error: "bg-red-500",
  };

  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${colors[status]}`}
      title={status}
    />
  );
}

export function McpStatus({ servers }: McpStatusProps) {
  if (servers.length === 0) {
    return (
      <div className="p-3 border-b border-neutral-700">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-neutral-400 text-xs uppercase tracking-wider">
            MCP Servers
          </span>
        </div>
        <div className="text-neutral-500 text-sm">No MCP servers configured</div>
      </div>
    );
  }

  const connectedCount = servers.filter((s) => s.status === "connected").length;

  return (
    <div className="p-3 border-b border-neutral-700">
      <div className="flex items-center justify-between mb-2">
        <span className="text-neutral-400 text-xs uppercase tracking-wider">
          MCP Servers
        </span>
        <span className="text-neutral-500 text-xs">
          {connectedCount}/{servers.length} connected
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {servers.map((server) => (
          <div
            key={server.name}
            className="flex items-center gap-2 px-2 py-1 bg-neutral-800 rounded text-sm"
          >
            <StatusBadge status={server.status} />
            <span className="text-neutral-300">{server.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

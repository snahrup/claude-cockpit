import { open } from "@tauri-apps/plugin-dialog";

interface DirectoryPickerProps {
  currentDirectory: string;
  recentDirectories: string[];
  onSelectDirectory: (path: string) => void;
}

export function DirectoryPicker({
  currentDirectory,
  recentDirectories,
  onSelectDirectory,
}: DirectoryPickerProps) {
  const handleBrowse = async () => {
    const selected = await open({
      directory: true,
      multiple: false,
      title: "Select Working Directory",
    });

    if (selected && typeof selected === "string") {
      onSelectDirectory(selected);
    }
  };

  const formatPath = (path: string) => {
    if (!path) return "Select a directory";
    const parts = path.split(/[\\/]+/).filter(Boolean);
    const tail = parts.slice(-2).join("/");
    return `/${tail || path}`;
  };

  return (
    <div className="py-2">
      <div className="flex items-center gap-2 mb-2 px-1">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
        <span className="text-xs font-medium text-ink-600">
          Working Directory
        </span>
      </div>

      <button
        onClick={handleBrowse}
        className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border border-ink-900/10 bg-surface hover:bg-surface-tertiary hover:border-ink-900/20 transition-colors text-left"
        title={currentDirectory || "Click to select directory"}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-accent shrink-0" fill="currentColor">
          <path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z" />
        </svg>
        <span className="flex-1 text-sm text-ink-700 truncate">
          {formatPath(currentDirectory)}
        </span>
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-muted shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {recentDirectories.length > 0 && (
        <div className="mt-2">
          <div className="text-xs text-muted px-1 mb-1.5">Recent</div>
          <div className="flex flex-col gap-1">
            {recentDirectories.slice(0, 3).map((dir) => {
              const shortName = dir.split(/[/\\]/).pop() || dir;
              const isActive = dir === currentDirectory;
              return (
                <button
                  key={dir}
                  onClick={() => onSelectDirectory(dir)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors ${
                    isActive
                      ? "bg-accent-subtle border border-accent/20 text-ink-800"
                      : "hover:bg-surface-tertiary text-ink-600 hover:text-ink-800"
                  }`}
                  title={dir}
                >
                  <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-accent" : "text-muted"}`} fill="currentColor">
                    <path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z" />
                  </svg>
                  <span className="text-xs truncate">{shortName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

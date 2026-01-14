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

  const displayPath = currentDirectory
    ? currentDirectory.length > 40
      ? "..." + currentDirectory.slice(-37)
      : currentDirectory
    : "No directory selected";

  return (
    <div className="p-3 border-b border-neutral-700">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-neutral-400 text-xs uppercase tracking-wider">
          Working Directory
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div
          className="flex-1 bg-neutral-800 px-3 py-2 rounded text-sm text-neutral-300 truncate cursor-pointer hover:bg-neutral-700 transition-colors"
          onClick={handleBrowse}
          title={currentDirectory || "Click to select directory"}
        >
          📁 {displayPath}
        </div>
        <button
          onClick={handleBrowse}
          className="px-3 py-2 bg-neutral-700 hover:bg-neutral-600 text-neutral-200 rounded text-sm transition-colors"
        >
          Browse
        </button>
      </div>

      {recentDirectories.length > 0 && (
        <div className="mt-2">
          <div className="text-neutral-500 text-xs mb-1">Recent:</div>
          <div className="flex flex-wrap gap-1">
            {recentDirectories.slice(0, 5).map((dir) => {
              const shortName = dir.split(/[/\\]/).pop() || dir;
              return (
                <button
                  key={dir}
                  onClick={() => onSelectDirectory(dir)}
                  className="px-2 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-neutral-200 rounded text-xs transition-colors truncate max-w-[120px]"
                  title={dir}
                >
                  {shortName}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

interface ModelSelectorProps {
  currentModel: string;
  onSelectModel: (model: string) => void;
  disabled?: boolean;
}

const MODELS = [
  { id: "opus", name: "Opus", description: "Most capable" },
  { id: "sonnet", name: "Sonnet", description: "Balanced" },
  { id: "haiku", name: "Haiku", description: "Fastest" },
];

export function ModelSelector({
  currentModel,
  onSelectModel,
  disabled = false,
}: ModelSelectorProps) {
  return (
    <div className="py-2">
      <div className="flex items-center gap-2 mb-2 px-1">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
        <span className="text-xs font-medium text-ink-600">
          Model
        </span>
      </div>

      <div className="flex gap-1 p-1 rounded-xl bg-surface-secondary">
        {MODELS.map((model) => (
          <button
            key={model.id}
            onClick={() => onSelectModel(model.id)}
            disabled={disabled}
            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              currentModel === model.id
                ? "bg-surface text-ink-800 shadow-soft"
                : "text-ink-500 hover:text-ink-700 hover:bg-surface/50"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            title={model.description}
          >
            {model.name}
          </button>
        ))}
      </div>
    </div>
  );
}

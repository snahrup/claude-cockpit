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
    <div className="p-3 border-b border-neutral-700">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-neutral-400 text-xs uppercase tracking-wider">
          Model
        </span>
      </div>

      <div className="flex gap-1">
        {MODELS.map((model) => (
          <button
            key={model.id}
            onClick={() => onSelectModel(model.id)}
            disabled={disabled}
            className={`flex-1 px-3 py-2 rounded text-sm transition-colors ${
              currentModel === model.id
                ? "bg-amber-600 text-white"
                : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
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

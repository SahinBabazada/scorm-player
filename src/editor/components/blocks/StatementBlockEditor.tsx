import type { StatementBlock } from "../../types";

interface Props {
  block: StatementBlock;
  onChange: (data: Partial<StatementBlock>) => void;
}

export function StatementBlockEditor({ block, onChange }: Props) {
  return (
    <div className="statement-editor">
      <div className="style-tabs">
        {(["accent", "dark", "light"] as const).map((s) => (
          <button
            key={s}
            className={`style-tab-btn ${block.style === s ? "active" : ""}`}
            onClick={() => onChange({ style: s })}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      <textarea
        className="editor-textarea"
        value={block.text}
        onChange={(e) => onChange({ text: e.target.value })}
        placeholder="Statement text..."
        rows={3}
      />
      <input
        className="editor-input"
        value={block.attribution}
        onChange={(e) => onChange({ attribution: e.target.value })}
        placeholder="Attribution (optional)"
      />
    </div>
  );
}

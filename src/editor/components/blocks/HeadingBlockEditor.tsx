import type { HeadingBlock } from "../../types";

interface Props {
  block: HeadingBlock;
  onChange: (data: Partial<HeadingBlock>) => void;
}

export function HeadingBlockEditor({ block, onChange }: Props) {
  return (
    <div className="heading-editor">
      <div className="heading-level-tabs">
        {([1, 2, 3] as const).map((lvl) => (
          <button
            key={lvl}
            className={`level-btn ${block.level === lvl ? "active" : ""}`}
            onClick={() => onChange({ level: lvl })}
          >
            H{lvl}
          </button>
        ))}
      </div>
      <input
        className="editor-input heading-input"
        style={{ fontSize: block.level === 1 ? 28 : block.level === 2 ? 22 : 18, fontWeight: 700 }}
        value={block.text}
        onChange={(e) => onChange({ text: e.target.value })}
        placeholder="Enter heading text..."
      />
    </div>
  );
}

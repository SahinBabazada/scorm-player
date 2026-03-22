import type { ButtonBlock } from "../../types";

interface Props {
  block: ButtonBlock;
  onChange: (data: Partial<ButtonBlock>) => void;
}

export function ButtonBlockEditor({ block, onChange }: Props) {
  return (
    <div className="button-editor">
      <div className="style-tabs">
        {(["primary", "outline", "ghost"] as const).map((s) => (
          <button
            key={s}
            className={`style-tab-btn ${block.style === s ? "active" : ""}`}
            onClick={() => onChange({ style: s })}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      <input
        className="editor-input"
        value={block.text}
        onChange={(e) => onChange({ text: e.target.value })}
        placeholder="Button text"
      />
      <input
        className="editor-input"
        value={block.url}
        onChange={(e) => onChange({ url: e.target.value })}
        placeholder="URL (e.g. https://example.com)"
      />
      <div className="button-preview-row">
        <span className="field-label">Preview:</span>
        <span className={`button-preview btn-${block.style}`}>
          {block.text || "Button"}
        </span>
      </div>
    </div>
  );
}

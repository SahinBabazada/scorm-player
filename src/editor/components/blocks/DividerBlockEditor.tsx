import type { DividerBlock } from "../../types";

interface Props {
  block: DividerBlock;
  onChange: (data: Partial<DividerBlock>) => void;
}

export function DividerBlockEditor({ block, onChange }: Props) {
  return (
    <div className="divider-editor">
      <div className="style-tabs">
        {(["line", "space", "dots"] as const).map((s) => (
          <button
            key={s}
            className={`style-tab-btn ${block.style === s ? "active" : ""}`}
            onClick={() => onChange({ style: s })}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      <div className="divider-preview">
        {block.style === "line" && <hr className="divider-line" />}
        {block.style === "dots" && <div className="divider-dots">• • •</div>}
        {block.style === "space" && <div className="divider-space" />}
      </div>
    </div>
  );
}

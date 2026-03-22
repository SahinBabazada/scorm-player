import { BLOCK_CATEGORIES, type BlockType } from "../types";

interface Props {
  onSelect: (type: BlockType) => void;
  onClose: () => void;
}

export function BlockPicker({ onSelect, onClose }: Props) {
  return (
    <div className="picker-overlay" onClick={onClose}>
      <div className="picker-panel" onClick={(e) => e.stopPropagation()}>
        <div className="picker-header">
          <h3>Add Block</h3>
          <button className="picker-close" onClick={onClose}>×</button>
        </div>
        <div className="picker-body">
          {Object.values(BLOCK_CATEGORIES).map((cat) => (
            <div key={cat.label} className="picker-category">
              <div className="picker-cat-label">{cat.label}</div>
              <div className="picker-grid">
                {cat.blocks.map((b) => (
                  <button
                    key={b.type}
                    className="picker-block-btn"
                    onClick={() => onSelect(b.type)}
                  >
                    <span className="picker-block-icon">{getBlockIcon(b.type)}</span>
                    <span className="picker-block-label">{b.label}</span>
                    <span className="picker-block-desc">{b.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getBlockIcon(type: BlockType): string {
  const icons: Record<BlockType, string> = {
    text: "T",
    heading: "H",
    statement: "!",
    image: "🖼",
    "image-text": "⬓",
    video: "▶",
    quote: "❝",
    list: "☰",
    divider: "—",
    accordion: "▤",
    tabs: "⊞",
    button: "⬡",
    "quiz-mc": "?",
    "quiz-tf": "TF",
    "knowledge-check": "✓",
  };
  return icons[type] ?? "?";
}

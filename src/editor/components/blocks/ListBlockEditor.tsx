import type { ListBlock } from "../../types";

interface Props {
  block: ListBlock;
  onChange: (data: Partial<ListBlock>) => void;
}

export function ListBlockEditor({ block, onChange }: Props) {
  const updateItem = (idx: number, value: string) => {
    const items = [...block.items];
    items[idx] = value;
    onChange({ items });
  };

  const addItem = () => {
    onChange({ items: [...block.items, ""] });
  };

  const removeItem = (idx: number) => {
    if (block.items.length <= 1) return;
    onChange({ items: block.items.filter((_, i) => i !== idx) });
  };

  return (
    <div className="list-editor">
      <div className="style-tabs">
        {(["bullet", "numbered", "icon"] as const).map((s) => (
          <button
            key={s}
            className={`style-tab-btn ${block.style === s ? "active" : ""}`}
            onClick={() => onChange({ style: s })}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="list-items">
        {block.items.map((item, idx) => (
          <div key={idx} className="list-item-row">
            <span className="list-item-bullet">
              {block.style === "numbered" ? `${idx + 1}.` : block.style === "icon" ? "★" : "•"}
            </span>
            <input
              className="editor-input"
              value={item}
              onChange={(e) => updateItem(idx, e.target.value)}
              placeholder={`Item ${idx + 1}`}
            />
            {block.items.length > 1 && (
              <button className="list-item-remove" onClick={() => removeItem(idx)}>×</button>
            )}
          </div>
        ))}
      </div>

      <button className="quiz-add-opt" onClick={addItem}>+ Add Item</button>
    </div>
  );
}

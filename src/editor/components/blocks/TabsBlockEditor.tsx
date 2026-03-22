import { v4 as uuid } from "uuid";
import type { TabsBlock, TabItem } from "../../types";

interface Props {
  block: TabsBlock;
  onChange: (data: Partial<TabsBlock>) => void;
}

export function TabsBlockEditor({ block, onChange }: Props) {
  const updateItem = (idx: number, data: Partial<TabItem>) => {
    const items = block.items.map((item, i) =>
      i === idx ? { ...item, ...data } : item
    );
    onChange({ items });
  };

  const addTab = () => {
    onChange({
      items: [...block.items, { id: uuid(), title: "", content: "" }],
    });
  };

  const removeTab = (idx: number) => {
    if (block.items.length <= 1) return;
    onChange({ items: block.items.filter((_, i) => i !== idx) });
  };

  return (
    <div className="tabs-editor">
      {block.items.map((item, idx) => (
        <div key={item.id} className="tab-item-editor">
          <div className="tab-item-header">
            <span className="tab-item-num">Tab {idx + 1}</span>
            <input
              className="editor-input"
              value={item.title}
              onChange={(e) => updateItem(idx, { title: e.target.value })}
              placeholder={`Tab ${idx + 1} title`}
            />
            {block.items.length > 1 && (
              <button className="list-item-remove" onClick={() => removeTab(idx)}>×</button>
            )}
          </div>
          <textarea
            className="editor-textarea"
            value={item.content}
            onChange={(e) => updateItem(idx, { content: e.target.value })}
            placeholder="Tab content..."
            rows={3}
          />
        </div>
      ))}
      <button className="quiz-add-opt" onClick={addTab}>+ Add Tab</button>
    </div>
  );
}

import { v4 as uuid } from "uuid";
import type { AccordionBlock, AccordionItem } from "../../types";

interface Props {
  block: AccordionBlock;
  onChange: (data: Partial<AccordionBlock>) => void;
}

export function AccordionBlockEditor({ block, onChange }: Props) {
  const updateItem = (idx: number, data: Partial<AccordionItem>) => {
    const items = block.items.map((item, i) =>
      i === idx ? { ...item, ...data } : item
    );
    onChange({ items });
  };

  const addItem = () => {
    onChange({
      items: [...block.items, { id: uuid(), title: "", content: "" }],
    });
  };

  const removeItem = (idx: number) => {
    if (block.items.length <= 1) return;
    onChange({ items: block.items.filter((_, i) => i !== idx) });
  };

  return (
    <div className="accordion-editor">
      {block.items.map((item, idx) => (
        <div key={item.id} className="accordion-item-editor">
          <div className="accordion-item-header">
            <span className="accordion-item-num">{idx + 1}</span>
            <input
              className="editor-input"
              value={item.title}
              onChange={(e) => updateItem(idx, { title: e.target.value })}
              placeholder={`Section ${idx + 1} title`}
            />
            {block.items.length > 1 && (
              <button className="list-item-remove" onClick={() => removeItem(idx)}>×</button>
            )}
          </div>
          <textarea
            className="editor-textarea"
            value={item.content}
            onChange={(e) => updateItem(idx, { content: e.target.value })}
            placeholder="Section content..."
            rows={3}
          />
        </div>
      ))}
      <button className="quiz-add-opt" onClick={addItem}>+ Add Section</button>
    </div>
  );
}

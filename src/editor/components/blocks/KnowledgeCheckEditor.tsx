import { v4 as uuid } from "uuid";
import type { KnowledgeCheckBlock, QuizOption } from "../../types";

interface Props {
  block: KnowledgeCheckBlock;
  onChange: (data: Partial<KnowledgeCheckBlock>) => void;
}

export function KnowledgeCheckEditor({ block, onChange }: Props) {
  const updateOption = (idx: number, text: string) => {
    const options = block.options.map((o, i) =>
      i === idx ? { ...o, text } : o
    );
    onChange({ options });
  };

  const addOption = () => {
    const opt: QuizOption = { id: uuid(), text: "" };
    onChange({ options: [...block.options, opt] });
  };

  const removeOption = (idx: number) => {
    if (block.options.length <= 2) return;
    const removed = block.options[idx];
    const options = block.options.filter((_, i) => i !== idx);
    onChange({
      options,
      correctOptionId: block.correctOptionId === removed.id ? "" : block.correctOptionId,
    });
  };

  return (
    <div className="quiz-editor">
      <div className="kc-badge">Ungraded Check</div>
      <textarea
        className="editor-textarea quiz-question"
        value={block.question}
        onChange={(e) => onChange({ question: e.target.value })}
        placeholder="Knowledge check question..."
        rows={2}
      />

      <div className="quiz-options-list">
        {block.options.map((opt, idx) => (
          <div key={opt.id} className="quiz-option-row">
            <label className="quiz-radio-label">
              <input
                type="radio"
                name={`kc-${block.id}`}
                checked={block.correctOptionId === opt.id}
                onChange={() => onChange({ correctOptionId: opt.id })}
              />
            </label>
            <input
              className="editor-input"
              value={opt.text}
              onChange={(e) => updateOption(idx, e.target.value)}
              placeholder={`Option ${idx + 1}`}
            />
            {block.options.length > 2 && (
              <button className="quiz-remove-opt" onClick={() => removeOption(idx)}>×</button>
            )}
          </div>
        ))}
      </div>

      <button className="quiz-add-opt" onClick={addOption}>+ Add Option</button>

      <textarea
        className="editor-textarea"
        value={block.explanation}
        onChange={(e) => onChange({ explanation: e.target.value })}
        placeholder="Explanation (shown after answering)..."
        rows={2}
      />
    </div>
  );
}

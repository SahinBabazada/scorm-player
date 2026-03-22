import { v4 as uuid } from "uuid";
import type { QuizMCBlock } from "../../types";

interface Props {
  block: QuizMCBlock;
  onChange: (data: Partial<QuizMCBlock>) => void;
}

export function QuizMCEditor({ block, onChange }: Props) {
  const addOption = () => {
    if (block.options.length >= 6) return;
    onChange({ options: [...block.options, { id: uuid(), text: "" }] });
  };

  const removeOption = (id: string) => {
    if (block.options.length <= 2) return;
    const options = block.options.filter((o) => o.id !== id);
    const correctId = block.correctOptionId === id ? "" : block.correctOptionId;
    onChange({ options, correctOptionId: correctId });
  };

  const updateOption = (id: string, text: string) => {
    onChange({
      options: block.options.map((o) => (o.id === id ? { ...o, text } : o)),
    });
  };

  return (
    <div className="quiz-editor">
      <input
        type="text"
        className="editor-input quiz-question"
        placeholder="Enter your question..."
        value={block.question}
        onChange={(e) => onChange({ question: e.target.value })}
      />

      <div className="quiz-options-list">
        {block.options.map((opt) => (
          <div key={opt.id} className="quiz-option-row">
            <label className="quiz-radio-label">
              <input
                type="radio"
                name={`correct-${block.id}`}
                checked={block.correctOptionId === opt.id}
                onChange={() => onChange({ correctOptionId: opt.id })}
              />
            </label>
            <input
              type="text"
              className="editor-input"
              placeholder="Option text..."
              value={opt.text}
              onChange={(e) => updateOption(opt.id, e.target.value)}
            />
            {block.options.length > 2 && (
              <button
                className="quiz-remove-opt"
                onClick={() => removeOption(opt.id)}
                title="Remove option"
              >
                x
              </button>
            )}
          </div>
        ))}
      </div>

      {block.options.length < 6 && (
        <button className="quiz-add-opt" onClick={addOption}>
          + Add Option
        </button>
      )}

      <input
        type="text"
        className="editor-input"
        placeholder="Feedback message (optional)"
        value={block.feedback}
        onChange={(e) => onChange({ feedback: e.target.value })}
      />
    </div>
  );
}

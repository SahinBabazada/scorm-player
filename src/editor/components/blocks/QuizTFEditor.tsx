import type { QuizTFBlock } from "../../types";

interface Props {
  block: QuizTFBlock;
  onChange: (data: Partial<QuizTFBlock>) => void;
}

export function QuizTFEditor({ block, onChange }: Props) {
  return (
    <div className="quiz-editor">
      <input
        type="text"
        className="editor-input quiz-question"
        placeholder="Enter a statement..."
        value={block.statement}
        onChange={(e) => onChange({ statement: e.target.value })}
      />

      <div className="tf-toggle">
        <button
          className={`tf-btn ${block.correctAnswer ? "active" : ""}`}
          onClick={() => onChange({ correctAnswer: true })}
        >
          True
        </button>
        <button
          className={`tf-btn ${!block.correctAnswer ? "active" : ""}`}
          onClick={() => onChange({ correctAnswer: false })}
        >
          False
        </button>
        <span className="tf-label">Correct answer</span>
      </div>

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

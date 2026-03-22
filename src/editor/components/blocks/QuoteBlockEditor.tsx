import type { QuoteBlock } from "../../types";

interface Props {
  block: QuoteBlock;
  onChange: (data: Partial<QuoteBlock>) => void;
}

export function QuoteBlockEditor({ block, onChange }: Props) {
  return (
    <div className="quote-editor">
      <div className="quote-mark">❝</div>
      <textarea
        className="editor-textarea quote-textarea"
        value={block.text}
        onChange={(e) => onChange({ text: e.target.value })}
        placeholder="Enter quote text..."
        rows={3}
      />
      <input
        className="editor-input"
        value={block.attribution}
        onChange={(e) => onChange({ attribution: e.target.value })}
        placeholder="— Attribution"
      />
    </div>
  );
}

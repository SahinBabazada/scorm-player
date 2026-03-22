import type { BlockType } from "../types";

interface Props {
  onAdd: (type: BlockType) => void;
}

const BLOCK_TYPES: { type: BlockType; label: string; icon: string }[] = [
  { type: "text", label: "Text", icon: "T" },
  { type: "image", label: "Image", icon: "I" },
  { type: "video", label: "Video", icon: "V" },
  { type: "quiz-mc", label: "Multiple Choice", icon: "?" },
  { type: "quiz-tf", label: "True/False", icon: "TF" },
];

export function BlockToolbar({ onAdd }: Props) {
  return (
    <div className="block-toolbar">
      <span className="toolbar-label">Add Block:</span>
      {BLOCK_TYPES.map(({ type, label, icon }) => (
        <button key={type} className="toolbar-add-btn" onClick={() => onAdd(type)}>
          <span className="toolbar-add-icon">{icon}</span>
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { EditorBlock, BlockType } from "../types";
import { TextBlockEditor } from "./blocks/TextBlockEditor";
import { HeadingBlockEditor } from "./blocks/HeadingBlockEditor";
import { StatementBlockEditor } from "./blocks/StatementBlockEditor";
import { ImageBlockEditor } from "./blocks/ImageBlockEditor";
import { ImageTextBlockEditor } from "./blocks/ImageTextBlockEditor";
import { VideoBlockEditor } from "./blocks/VideoBlockEditor";
import { QuoteBlockEditor } from "./blocks/QuoteBlockEditor";
import { ListBlockEditor } from "./blocks/ListBlockEditor";
import { DividerBlockEditor } from "./blocks/DividerBlockEditor";
import { AccordionBlockEditor } from "./blocks/AccordionBlockEditor";
import { TabsBlockEditor } from "./blocks/TabsBlockEditor";
import { ButtonBlockEditor } from "./blocks/ButtonBlockEditor";
import { QuizMCEditor } from "./blocks/QuizMCEditor";
import { QuizTFEditor } from "./blocks/QuizTFEditor";
import { KnowledgeCheckEditor } from "./blocks/KnowledgeCheckEditor";

const BLOCK_META: Record<BlockType, { label: string; icon: string }> = {
  text: { label: "Text", icon: "T" },
  heading: { label: "Heading", icon: "H" },
  statement: { label: "Statement", icon: "!" },
  image: { label: "Image", icon: "🖼" },
  "image-text": { label: "Image & Text", icon: "⬓" },
  video: { label: "Video", icon: "▶" },
  quote: { label: "Quote", icon: "❝" },
  list: { label: "List", icon: "☰" },
  divider: { label: "Divider", icon: "—" },
  accordion: { label: "Accordion", icon: "▤" },
  tabs: { label: "Tabs", icon: "⊞" },
  button: { label: "Button", icon: "⬡" },
  "quiz-mc": { label: "Multiple Choice", icon: "?" },
  "quiz-tf": { label: "True / False", icon: "TF" },
  "knowledge-check": { label: "Knowledge Check", icon: "✓" },
};

interface Props {
  block: EditorBlock;
  onUpdate: (data: Partial<EditorBlock>) => void;
  onRemove: () => void;
  onDuplicate: () => void;
}

export function BlockItem({ block, onUpdate, onRemove, onDuplicate }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const meta = BLOCK_META[block.type] ?? { label: block.type, icon: "?" };

  function renderEditor() {
    switch (block.type) {
      case "text":
        return <TextBlockEditor block={block} onChange={onUpdate} />;
      case "heading":
        return <HeadingBlockEditor block={block} onChange={onUpdate} />;
      case "statement":
        return <StatementBlockEditor block={block} onChange={onUpdate} />;
      case "image":
        return <ImageBlockEditor block={block} onChange={onUpdate} />;
      case "image-text":
        return <ImageTextBlockEditor block={block} onChange={onUpdate} />;
      case "video":
        return <VideoBlockEditor block={block} onChange={onUpdate} />;
      case "quote":
        return <QuoteBlockEditor block={block} onChange={onUpdate} />;
      case "list":
        return <ListBlockEditor block={block} onChange={onUpdate} />;
      case "divider":
        return <DividerBlockEditor block={block} onChange={onUpdate} />;
      case "accordion":
        return <AccordionBlockEditor block={block} onChange={onUpdate} />;
      case "tabs":
        return <TabsBlockEditor block={block} onChange={onUpdate} />;
      case "button":
        return <ButtonBlockEditor block={block} onChange={onUpdate} />;
      case "quiz-mc":
        return <QuizMCEditor block={block} onChange={onUpdate} />;
      case "quiz-tf":
        return <QuizTFEditor block={block} onChange={onUpdate} />;
      case "knowledge-check":
        return <KnowledgeCheckEditor block={block} onChange={onUpdate} />;
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="block-item">
      <div className="block-item-header">
        <button className="drag-handle" {...attributes} {...listeners}>⠿</button>
        <span className="block-type-icon">{meta.icon}</span>
        <span className="block-type-label">{meta.label}</span>
        <div className="block-actions">
          <button className="block-action-btn" onClick={onDuplicate} title="Duplicate">⧉</button>
          <button className="block-action-btn danger" onClick={onRemove} title="Remove">×</button>
        </div>
      </div>
      <div className="block-item-body">{renderEditor()}</div>
    </div>
  );
}

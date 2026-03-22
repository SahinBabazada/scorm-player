import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { EditorBlock } from "../types";
import { BlockItem } from "./BlockItem";

interface Props {
  blocks: EditorBlock[];
  onUpdate: (blockId: string, data: Partial<EditorBlock>) => void;
  onRemove: (blockId: string) => void;
  onDuplicate: (blockId: string) => void;
  onReorder: (oldIndex: number, newIndex: number) => void;
  onInsertAt: (index: number) => void;
}

export function BlockList({ blocks, onUpdate, onRemove, onDuplicate, onReorder, onInsertAt }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = blocks.findIndex((b) => b.id === active.id);
      const newIndex = blocks.findIndex((b) => b.id === over.id);
      onReorder(oldIndex, newIndex);
    }
  };

  if (blocks.length === 0) {
    return (
      <div className="blocks-empty">
        <div className="blocks-empty-icon">+</div>
        <h3>No blocks yet</h3>
        <p>Click "Add Block" below to start building your lesson</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div className="block-list">
          {blocks.map((block, idx) => (
            <div key={block.id}>
              {/* Insert point between blocks */}
              <div className="block-insert-line" onClick={() => onInsertAt(idx)}>
                <span className="block-insert-btn">+</span>
              </div>
              <BlockItem
                block={block}
                onUpdate={(data) => onUpdate(block.id, data)}
                onRemove={() => onRemove(block.id)}
                onDuplicate={() => onDuplicate(block.id)}
              />
            </div>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

import { useState, useMemo } from "react";
import { useEditorState } from "./hooks/useEditorState";
import { CourseOutline } from "./components/CourseOutline";
import { BlockList } from "./components/BlockList";
import { BlockPicker } from "./components/BlockPicker";
import { CourseSettingsPanel } from "./components/CourseSettingsPanel";
import { ThemePanel } from "./components/ThemePanel";
import { exportScormPackage } from "./export/scorm-exporter";
import type { BlockType } from "./types";
import "./EditorPage.css";

interface Props {
  onBack: () => void;
}

export function EditorPage({ onBack }: Props) {
  const {
    course,
    addBlock,
    updateBlock,
    removeBlock,
    duplicateBlock,
    reorderBlocks,
    addSection,
    updateSection,
    removeSection,
    addLesson,
    updateLesson,
    removeLesson,
    updateSettings,
    updateTheme,
    resetCourse,
  } = useEditorState();

  const [activeLessonId, setActiveLessonId] = useState(() => {
    return course.sections[0]?.lessons[0]?.id ?? "";
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showTheme, setShowTheme] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);

  const activeLesson = useMemo(() => {
    for (const s of course.sections) {
      for (const l of s.lessons) {
        if (l.id === activeLessonId) return l;
      }
    }
    return course.sections[0]?.lessons[0] ?? null;
  }, [course.sections, activeLessonId]);

  const handleAddBlock = (blockType: BlockType, index?: number) => {
    if (activeLesson) {
      addBlock(activeLesson.id, blockType, index);
    }
    setPickerIndex(null);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportScormPackage(course);
    } catch (err) {
      alert(`Export failed: ${err}`);
    } finally {
      setExporting(false);
    }
  };

  const totalBlocks = course.sections.reduce(
    (n, s) => n + s.lessons.reduce((m, l) => m + l.blocks.length, 0),
    0
  );

  return (
    <div className="editor-page">
      {/* Header */}
      <header className="editor-header">
        <div className="editor-header-left">
          <button className="editor-back" onClick={onBack}>
            ← Back
          </button>
          <div className="editor-title-wrap">
            <input
              type="text"
              className="editor-title-input"
              value={course.settings.title}
              onChange={(e) => updateSettings({ title: e.target.value })}
              placeholder="Course title..."
            />
          </div>
        </div>

        <div className="editor-header-right">
          <button className="editor-btn secondary" onClick={() => setShowTheme(true)}>
            Theme
          </button>
          <button className="editor-btn secondary" onClick={() => setShowSettings(true)}>
            Settings
          </button>
          <button
            className="editor-btn primary"
            onClick={handleExport}
            disabled={exporting || totalBlocks === 0}
          >
            {exporting ? "Exporting..." : "Export SCORM"}
          </button>
        </div>
      </header>

      {/* Main layout: outline | editor */}
      <div className="editor-main">
        {/* Course Outline sidebar */}
        <div className="editor-outline-pane">
          <CourseOutline
            sections={course.sections}
            activeLessonId={activeLesson?.id ?? ""}
            onSelectLesson={setActiveLessonId}
            onAddSection={addSection}
            onUpdateSection={updateSection}
            onRemoveSection={removeSection}
            onAddLesson={addLesson}
            onUpdateLesson={updateLesson}
            onRemoveLesson={removeLesson}
          />
        </div>

        {/* Block editor */}
        <div className="editor-blocks-pane">
          {activeLesson && (
            <>
              <div className="lesson-header">
                <h2 className="lesson-title">{activeLesson.title || "Untitled Lesson"}</h2>
                <span className="lesson-block-count">
                  {activeLesson.blocks.length} {activeLesson.blocks.length === 1 ? "block" : "blocks"}
                </span>
              </div>

              <BlockList
                blocks={activeLesson.blocks}
                onUpdate={(blockId, data) => updateBlock(activeLesson.id, blockId, data)}
                onRemove={(blockId) => removeBlock(activeLesson.id, blockId)}
                onDuplicate={(blockId) => duplicateBlock(activeLesson.id, blockId)}
                onReorder={(oldIdx, newIdx) => reorderBlocks(activeLesson.id, oldIdx, newIdx)}
                onInsertAt={(index) => setPickerIndex(index)}
              />

              {/* Bottom add block button */}
              <div className="add-block-bottom">
                <button
                  className="add-block-trigger"
                  onClick={() => setPickerIndex(activeLesson.blocks.length)}
                >
                  + Add Block
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Block picker overlay */}
      {pickerIndex !== null && (
        <BlockPicker
          onSelect={(type) => handleAddBlock(type, pickerIndex)}
          onClose={() => setPickerIndex(null)}
        />
      )}

      {/* Settings modal */}
      {showSettings && (
        <CourseSettingsPanel
          settings={course.settings}
          onUpdate={updateSettings}
          onClose={() => setShowSettings(false)}
          onReset={resetCourse}
        />
      )}

      {/* Theme modal */}
      {showTheme && (
        <ThemePanel
          theme={course.theme}
          onUpdate={updateTheme}
          onClose={() => setShowTheme(false)}
        />
      )}
    </div>
  );
}

import { useState } from "react";
import type { Section } from "../types";

interface Props {
  sections: Section[];
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  onAddSection: () => void;
  onUpdateSection: (id: string, title: string) => void;
  onRemoveSection: (id: string) => void;
  onAddLesson: (sectionId: string) => void;
  onUpdateLesson: (id: string, title: string) => void;
  onRemoveLesson: (id: string) => void;
}

export function CourseOutline({
  sections, activeLessonId, onSelectLesson,
  onAddSection, onUpdateSection, onRemoveSection,
  onAddLesson, onUpdateLesson, onRemoveLesson,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const totalLessons = sections.reduce((n, s) => n + s.lessons.length, 0);
  let lessonCounter = 0;

  return (
    <div className="course-outline">
      <div className="outline-header">
        <span className="outline-label">Course Outline</span>
        <span className="outline-count">{totalLessons} lessons</span>
      </div>

      <div className="outline-tree">
        {sections.map((section, si) => (
          <div key={section.id} className="outline-section">
            <div className="outline-section-header">
              {editingId === section.id ? (
                <input
                  className="outline-edit-input"
                  value={section.title}
                  autoFocus
                  onChange={(e) => onUpdateSection(section.id, e.target.value)}
                  onBlur={() => setEditingId(null)}
                  onKeyDown={(e) => e.key === "Enter" && setEditingId(null)}
                />
              ) : (
                <span
                  className="outline-section-title"
                  onDoubleClick={() => setEditingId(section.id)}
                >
                  {section.title || `Section ${si + 1}`}
                </span>
              )}
              <div className="outline-section-actions">
                <button
                  className="outline-action-btn"
                  onClick={() => onAddLesson(section.id)}
                  title="Add lesson"
                >+</button>
                {sections.length > 1 && (
                  <button
                    className="outline-action-btn danger"
                    onClick={() => onRemoveSection(section.id)}
                    title="Remove section"
                  >x</button>
                )}
              </div>
            </div>

            {section.lessons.map((lesson) => {
              lessonCounter++;
              const num = lessonCounter;
              return (
                <div
                  key={lesson.id}
                  className={`outline-lesson ${activeLessonId === lesson.id ? "active" : ""}`}
                  onClick={() => onSelectLesson(lesson.id)}
                >
                  <span className="outline-lesson-num">{String(num).padStart(2, "0")}</span>
                  {editingId === lesson.id ? (
                    <input
                      className="outline-edit-input"
                      value={lesson.title}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => onUpdateLesson(lesson.id, e.target.value)}
                      onBlur={() => setEditingId(null)}
                      onKeyDown={(e) => e.key === "Enter" && setEditingId(null)}
                    />
                  ) : (
                    <span
                      className="outline-lesson-title"
                      onDoubleClick={(e) => { e.stopPropagation(); setEditingId(lesson.id); }}
                    >
                      {lesson.title || "Untitled Lesson"}
                    </span>
                  )}
                  <span className="outline-lesson-blocks">{lesson.blocks.length}</span>
                  {section.lessons.length > 1 && (
                    <button
                      className="outline-lesson-remove"
                      onClick={(e) => { e.stopPropagation(); onRemoveLesson(lesson.id); }}
                    >x</button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <button className="outline-add-section" onClick={onAddSection}>
        + Add Section
      </button>
    </div>
  );
}

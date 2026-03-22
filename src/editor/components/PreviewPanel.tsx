import { useMemo } from "react";
import type { EditorCourse } from "../types";
import { generateCourseHTML } from "../export/html-templates";

interface Props {
  course: EditorCourse;
}

export function PreviewPanel({ course }: Props) {
  const totalBlocks = course.sections.reduce(
    (n, s) => n + s.lessons.reduce((m, l) => m + l.blocks.length, 0),
    0
  );

  const previewHtml = useMemo(() => {
    if (totalBlocks === 0) return "";
    return generateCourseHTML(course);
  }, [course, totalBlocks]);

  if (totalBlocks === 0) {
    return (
      <div className="preview-empty">
        <p>Add blocks to see a live preview</p>
      </div>
    );
  }

  return (
    <iframe
      className="preview-iframe"
      srcDoc={previewHtml}
      title="Course Preview"
    />
  );
}

import JSZip from "jszip";
import { saveAs } from "file-saver";
import type { EditorCourse, EditorBlock } from "../types";
import { generateCourseHTML } from "./html-templates";
import { SCORM_RUNTIME_JS } from "./scorm-runtime-template";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function exportScormPackage(course: EditorCourse): Promise<void> {
  const zip = new JSZip();

  const mediaFiles: { name: string; blob: Blob }[] = [];
  let mediaIndex = 0;

  // Deep clone course for export, rewriting media paths
  const exportCourse: EditorCourse = JSON.parse(JSON.stringify(course));

  // Iterate all blocks across sections/lessons
  for (const section of course.sections) {
    for (const lesson of section.lessons) {
      for (let i = 0; i < lesson.blocks.length; i++) {
        const block = lesson.blocks[i];
        // Find matching block in export copy
        const exportSection = exportCourse.sections.find(s => s.id === section.id);
        const exportLesson = exportSection?.lessons.find(l => l.id === lesson.id);
        const exportBlock = exportLesson?.blocks[i];
        if (!exportBlock) continue;

        await processBlockMedia(block, exportBlock, mediaFiles, mediaIndex);
        mediaIndex = mediaFiles.length;
      }
    }
  }

  // Handle theme media
  if (course.theme.logoFile) {
    const ext = course.theme.logoFile.name.split(".").pop() || "png";
    const filename = `media/logo.${ext}`;
    mediaFiles.push({ name: filename, blob: course.theme.logoFile });
    exportCourse.theme.logo = filename;
  }
  if (course.theme.coverImageFile) {
    const ext = course.theme.coverImageFile.name.split(".").pop() || "jpg";
    const filename = `media/cover.${ext}`;
    mediaFiles.push({ name: filename, blob: course.theme.coverImageFile });
    exportCourse.theme.coverImage = filename;
  }

  const html = generateCourseHTML(exportCourse);
  zip.file("index.html", html);
  zip.file("scormapi.js", SCORM_RUNTIME_JS);

  for (const media of mediaFiles) {
    zip.file(media.name, media.blob);
  }

  const allFiles = ["index.html", "scormapi.js", ...mediaFiles.map(m => m.name)];

  const courseId = `course-${Date.now()}`;
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${courseId}" version="1"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
                       http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="org-1">
    <organization identifier="org-1">
      <title>${escapeXml(course.settings.title)}</title>
      <item identifier="item-1" identifierref="res-1">
        <title>${escapeXml(course.settings.title)}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res-1" type="webcontent" adlcp:scormtype="sco" href="index.html">
${allFiles.map(f => `      <file href="${f}" />`).join("\n")}
    </resource>
  </resources>
</manifest>`;

  zip.file("imsmanifest.xml", manifest);

  const blob = await zip.generateAsync({ type: "blob" });
  const filename = course.settings.title
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .replace(/\s+/g, "_")
    .toLowerCase();
  saveAs(blob, `${filename || "course"}_scorm12.zip`);
}

async function processBlockMedia(
  block: EditorBlock,
  exportBlock: EditorBlock,
  mediaFiles: { name: string; blob: Blob }[],
  startIndex: number,
) {
  let idx = startIndex;

  if (block.type === "image" && "file" in block && block.file) {
    const ext = block.file.name.split(".").pop() || "jpg";
    const filename = `media/image_${idx}.${ext}`;
    mediaFiles.push({ name: filename, blob: block.file });
    (exportBlock as any).src = filename;
  } else if (block.type === "image" && block.src?.startsWith("blob:")) {
    try {
      const resp = await fetch(block.src);
      const blob = await resp.blob();
      const filename = `media/image_${idx}.jpg`;
      mediaFiles.push({ name: filename, blob });
      (exportBlock as any).src = filename;
    } catch {}
  }

  if (block.type === "image-text" && "imageFile" in block && block.imageFile) {
    const ext = block.imageFile.name.split(".").pop() || "jpg";
    const filename = `media/image_${mediaFiles.length}.${ext}`;
    mediaFiles.push({ name: filename, blob: block.imageFile });
    (exportBlock as any).imageSrc = filename;
  } else if (block.type === "image-text" && block.imageSrc?.startsWith("blob:")) {
    try {
      const resp = await fetch(block.imageSrc);
      const blob = await resp.blob();
      const filename = `media/image_${mediaFiles.length}.jpg`;
      mediaFiles.push({ name: filename, blob });
      (exportBlock as any).imageSrc = filename;
    } catch {}
  }

  if (block.type === "video" && "file" in block && block.file) {
    const ext = block.file.name.split(".").pop() || "mp4";
    const filename = `media/video_${mediaFiles.length}.${ext}`;
    mediaFiles.push({ name: filename, blob: block.file });
    (exportBlock as any).src = filename;
  } else if (block.type === "video" && block.src?.startsWith("blob:")) {
    try {
      const resp = await fetch(block.src);
      const blob = await resp.blob();
      const filename = `media/video_${mediaFiles.length}.mp4`;
      mediaFiles.push({ name: filename, blob });
      (exportBlock as any).src = filename;
    } catch {}
  }
}

import JSZip from "jszip";

export interface UploadedCourse {
  id: string;
  name: string;
  version: string;
  /** Virtual base path served by the service worker */
  basePath: string;
  /** Map of relative file paths to typed Blobs */
  fileBlobs: Map<string, Blob>;
}

let swReady: Promise<void> | null = null;

/** Register the service worker that serves uploaded SCORM files */
export function initServiceWorker(): Promise<void> {
  if (swReady) return swReady;

  swReady = (async () => {
    if (!("serviceWorker" in navigator)) {
      throw new Error("Service Workers not supported in this browser");
    }
    await navigator.serviceWorker.register("/scorm-sw.js");

    // Wait until the SW is active and controlling this page
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), { once: true });
        // Fallback in case it's already controlling
        setTimeout(resolve, 3000);
      });
    }

    // Ensure it's ready
    await navigator.serviceWorker.ready;
  })();

  return swReady;
}

/**
 * Extracts a SCORM .zip and registers its files with the Service Worker.
 */
export async function extractScormZip(file: File): Promise<UploadedCourse> {
  await initServiceWorker();

  const zip = await JSZip.loadAsync(file);

  // Find imsmanifest.xml (may be at root or inside a subfolder)
  let manifestPath = "";
  let prefix = "";
  zip.forEach((path) => {
    if (path.toLowerCase().endsWith("imsmanifest.xml") && !manifestPath) {
      manifestPath = path;
      const parts = path.split("/");
      if (parts.length > 1) {
        prefix = parts.slice(0, -1).join("/") + "/";
      }
    }
  });

  if (!manifestPath) {
    throw new Error("No imsmanifest.xml found in the ZIP file");
  }

  const courseId = `scorm-upload-${Date.now()}`;
  const fileBlobs = new Map<string, Blob>();
  const swFiles: Record<string, Blob> = {};

  for (const [path, zipEntry] of Object.entries(zip.files)) {
    if (zipEntry.dir) continue;

    const blob = await zipEntry.async("blob");
    const mimeType = guessMimeType(path);
    const typedBlob = new Blob([blob], { type: mimeType });

    const relativePath = prefix ? path.replace(prefix, "") : path;
    fileBlobs.set(relativePath, typedBlob);
    swFiles[relativePath] = typedBlob;
  }

  // Send files to service worker
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: "REGISTER_COURSE",
      courseId,
      files: swFiles,
    });

    // Wait for acknowledgment
    await new Promise<void>((resolve) => {
      const handler = (event: MessageEvent) => {
        if (event.data.type === "COURSE_REGISTERED" && event.data.courseId === courseId) {
          navigator.serviceWorker.removeEventListener("message", handler);
          resolve();
        }
      };
      navigator.serviceWorker.addEventListener("message", handler);
      setTimeout(resolve, 1000); // fallback
    });
  }

  // Parse manifest for metadata
  const manifestBlob = await zip.file(manifestPath)!.async("text");
  const parser = new DOMParser();
  const doc = parser.parseFromString(manifestBlob, "text/xml");
  const title =
    doc.querySelector("organization > title")?.textContent?.trim() ||
    file.name.replace(/\.zip$/i, "");
  const schemaVersion =
    doc.querySelector("schemaversion")?.textContent?.trim() || "";
  const version = schemaVersion.includes("2004") ? "2004" : "1.2";

  return {
    id: courseId,
    name: title,
    version,
    basePath: `/${courseId}`,
    fileBlobs,
  };
}

function guessMimeType(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  const types: Record<string, string> = {
    html: "text/html",
    htm: "text/html",
    css: "text/css",
    js: "application/javascript",
    json: "application/json",
    xml: "application/xml",
    xsd: "application/xml",
    dtd: "application/xml-dtd",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    svg: "image/svg+xml",
    webp: "image/webp",
    mp3: "audio/mpeg",
    mp4: "video/mp4",
    webm: "video/webm",
    woff: "font/woff",
    woff2: "font/woff2",
    ttf: "font/ttf",
    pdf: "application/pdf",
  };
  return types[ext] || "application/octet-stream";
}

/** Unregister course files from service worker */
export function releaseUploadedCourse(course: UploadedCourse) {
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: "UNREGISTER_COURSE",
      courseId: course.id,
    });
  }
  course.fileBlobs.clear();
}

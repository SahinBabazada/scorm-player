/**
 * Service Worker that intercepts fetch requests for uploaded SCORM content.
 * Files are stored in a virtual filesystem and served from memory.
 */

const FILE_STORE = new Map();

self.addEventListener("message", (event) => {
  const { type, files, courseId } = event.data;

  if (type === "REGISTER_COURSE") {
    for (const [path, blob] of Object.entries(files)) {
      const key = `/${courseId}/${path}`;
      FILE_STORE.set(key, blob);
    }
    console.log(`[SCORM SW] Registered ${Object.keys(files).length} files for ${courseId}`);
    event.source.postMessage({ type: "COURSE_REGISTERED", courseId });
  }

  if (type === "UNREGISTER_COURSE") {
    const prefix = `/${courseId}/`;
    for (const key of FILE_STORE.keys()) {
      if (key.startsWith(prefix)) FILE_STORE.delete(key);
    }
    console.log(`[SCORM SW] Unregistered course ${courseId}`);
  }

  if (type === "LIST_FILES") {
    const keys = [...FILE_STORE.keys()].filter(k => k.includes(courseId));
    event.source.postMessage({ type: "FILE_LIST", courseId, keys });
  }
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  let path = url.pathname;

  // Only intercept requests for uploaded SCORM content
  if (!path.includes("/scorm-upload-")) return;

  // Normalize: resolve any /../ or /./ in the path
  // The browser usually does this, but let's be safe
  const parts = path.split("/").filter(Boolean);
  const resolved = [];
  for (const part of parts) {
    if (part === "..") {
      resolved.pop();
    } else if (part !== ".") {
      resolved.push(part);
    }
  }
  path = "/" + resolved.join("/");

  const blob = FILE_STORE.get(path);
  if (blob) {
    event.respondWith(
      new Response(blob, {
        status: 200,
        headers: { "Content-Type": blob.type || "application/octet-stream" },
      })
    );
  } else {
    // Try case-insensitive match
    const lowerPath = path.toLowerCase();
    for (const [key, val] of FILE_STORE.entries()) {
      if (key.toLowerCase() === lowerPath) {
        event.respondWith(
          new Response(val, {
            status: 200,
            headers: { "Content-Type": val.type || "application/octet-stream" },
          })
        );
        return;
      }
    }
    console.warn(`[SCORM SW] File not found: ${path}`);
  }
});

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

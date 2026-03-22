import { useEffect, useState, useCallback } from "react";
import { ScormAPI12, type ScormData } from "../lib/ScormAPI12";
import type { ScormManifest } from "../lib/manifest-parser";
import { ContentNavigator } from "./ContentNavigator";
import type { UploadedCourse } from "../lib/scorm-uploader";

interface ScormPlayerProps {
  courseBasePath: string;
  courseName: string;
  uploadedCourse?: UploadedCourse;
  onClose: () => void;
}

export function ScormPlayer({
  courseBasePath,
  courseName,
  uploadedCourse,
  onClose,
}: ScormPlayerProps) {
  const [manifest, setManifest] = useState<ScormManifest | null>(null);
  const [launchUrl, setLaunchUrl] = useState<string | null>(null);
  const [hasRuntime, setHasRuntime] = useState(true);
  const [trackingData, setTrackingData] = useState<ScormData>({});
  const [error, setError] = useState("");
  const [showDebug, setShowDebug] = useState(true);

  const handleScormChange = useCallback((key: string, value: string) => {
    setTrackingData((prev) => ({ ...prev, [key]: value }));
  }, []);

  // For uploaded courses, basePath is /<courseId>; for static, it's the folder path
  const effectiveBasePath = uploadedCourse ? uploadedCourse.basePath : courseBasePath;

  const resolveUrl = useCallback(
    (relativePath: string): string => `${effectiveBasePath}/${relativePath}`,
    [effectiveBasePath]
  );

  // Parse manifest and detect runtime
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const manifestUrl = `${effectiveBasePath}/imsmanifest.xml`;
        const resp = await fetch(manifestUrl);
        if (!resp.ok) throw new Error(`Failed to fetch manifest: ${resp.status}`);
        const manifestText = await resp.text();

        const parser = new DOMParser();
        const doc = parser.parseFromString(manifestText, "text/xml");
        const schemaVer = doc.querySelector("schemaversion")?.textContent?.trim() || "";
        const parsedVersion: "1.2" | "2004" = schemaVer.includes("2004") ? "2004" : "1.2";

        const manifestEl = doc.querySelector("manifest");
        const orgsEl = doc.querySelector("organizations");
        const defaultOrg = orgsEl?.getAttribute("default") || "";
        const orgEl = doc.querySelector(`organization[identifier="${defaultOrg}"]`) || doc.querySelector("organization");
        const title = orgEl?.querySelector(":scope > title")?.textContent?.trim() || courseName;

        const resourceMap = new Map<string, string>();
        const contentPages: string[] = [];

        doc.querySelectorAll("resource").forEach((res) => {
          const resId = res.getAttribute("identifier") || "";
          const href = res.getAttribute("href") || "";
          res.querySelectorAll("file").forEach((f) => {
            const fileHref = f.getAttribute("href") || "";
            if (
              fileHref.endsWith(".html") &&
              !fileHref.startsWith("shared/") &&
              !fileHref.includes("assessment")
            ) {
              contentPages.push(fileHref);
            }
          });
          resourceMap.set(resId, href);
        });

        const items: ScormManifest["items"] = [];
        (orgEl?.querySelectorAll("item") || []).forEach((item) => {
          const refId = item.getAttribute("identifierref") || "";
          items.push({
            identifier: item.getAttribute("identifier") || "",
            title: item.querySelector(":scope > title")?.textContent?.trim() || "Untitled",
            resourceHref: resourceMap.get(refId) || "",
          });
        });

        const parsed: ScormManifest = {
          identifier: manifestEl?.getAttribute("identifier") || "",
          version: manifestEl?.getAttribute("version") || "1",
          scormVersion: parsedVersion,
          title,
          items,
          resources: [],
          defaultOrganization: defaultOrg,
          contentPages,
        };

        if (cancelled) return;
        setManifest(parsed);

        if (parsed.items.length > 0) {
          const href = parsed.items[0].resourceHref;
          const url = resolveUrl(href);

          try {
            const resp = await fetch(url);
            const html = await resp.text();
            // Only treat as stub if the page explicitly says "Not implemented yet"
            // and has no script tags (i.e., truly a placeholder page)
            const isStub = html.includes("Not implemented yet") && !html.includes("<script");

            if (isStub && parsed.contentPages.length > 0) {
              setHasRuntime(false);
            } else {
              setHasRuntime(true);
              setLaunchUrl(url);
            }
          } catch {
            // If we can't fetch the launchpage, fall back to content navigator
            if (parsed.contentPages.length > 0) {
              setHasRuntime(false);
            }
          }
        }
      } catch (err) {
        if (!cancelled) setError(`Failed to load course: ${err}`);
      }
    }

    init();
    return () => { cancelled = true; };
  }, [effectiveBasePath, courseName, resolveUrl]);

  // Set up SCORM API on window
  useEffect(() => {
    const api = new ScormAPI12(undefined, handleScormChange);
    (window as any).API = api;
    return () => { delete (window as any).API; };
  }, [handleScormChange]);

  if (error) return <div className="error">{error}</div>;
  if (!manifest) return <div className="loading">Loading course...</div>;

  const versionBadge = (
    <span className="badge badge-scorm">SCORM {manifest.scormVersion}</span>
  );

  // Packaging-only SCO
  if (!hasRuntime && manifest.contentPages.length > 0) {
    return (
      <div className="scorm-player">
        <div className="player-header">
          <h2>{manifest.title}</h2>
          {versionBadge}
          <span className="badge badge-info">Custom Navigator</span>
          <button className="player-close" onClick={onClose} title="Close player">x</button>
        </div>
        <ContentNavigator
          courseBasePath={effectiveBasePath}
          pages={manifest.contentPages}
          title={manifest.title}
          resolveUrl={resolveUrl}
        />
      </div>
    );
  }

  // Runtime SCO
  if (!launchUrl) return <div className="loading">Loading course...</div>;

  return (
    <div className="scorm-player">
      <div className="player-header">
        <h2>{manifest.title}</h2>
        {versionBadge}
        <button className="debug-toggle" onClick={() => setShowDebug(!showDebug)}>
          {showDebug ? "Hide" : "Show"} Debug
        </button>
        <button className="player-close" onClick={onClose} title="Close player">x</button>
      </div>

      <div className="player-body">
        <iframe
          className="scorm-iframe"
          title={manifest.title}
          src={launchUrl}
        />

        {showDebug && (
          <div className="debug-panel">
            <h3>SCORM Tracking Data</h3>
            <table>
              <thead>
                <tr><th>Element</th><th>Value</th></tr>
              </thead>
              <tbody>
                {Object.entries(trackingData).length === 0 ? (
                  <tr><td colSpan={2} className="empty">Waiting for SCO to initialize...</td></tr>
                ) : (
                  Object.entries(trackingData).map(([key, value]) => (
                    <tr key={key}>
                      <td className="key">{key}</td>
                      <td className="value">{value}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export interface ScormItem {
  identifier: string;
  title: string;
  resourceHref: string;
}

export interface ScormResource {
  identifier: string;
  href: string;
  scormType: string;
  files: string[];
}

export interface ScormManifest {
  identifier: string;
  version: string;
  scormVersion: "1.2" | "2004";
  title: string;
  items: ScormItem[];
  resources: ScormResource[];
  defaultOrganization: string;
  /** HTML content pages extracted from resource file lists (excludes shared/utility files) */
  contentPages: string[];
}

export async function parseManifest(manifestUrl: string): Promise<ScormManifest> {
  const response = await fetch(manifestUrl);
  const text = await response.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "text/xml");

  const schemaVersion = doc.querySelector("schemaversion")?.textContent?.trim() || "";
  const scormVersion: "1.2" | "2004" = schemaVersion.includes("2004") ? "2004" : "1.2";

  const manifestEl = doc.querySelector("manifest");
  const identifier = manifestEl?.getAttribute("identifier") || "";
  const version = manifestEl?.getAttribute("version") || "1";

  const orgsEl = doc.querySelector("organizations");
  const defaultOrg = orgsEl?.getAttribute("default") || "";

  const orgEl = doc.querySelector(`organization[identifier="${defaultOrg}"]`) || doc.querySelector("organization");
  const title = orgEl?.querySelector(":scope > title")?.textContent?.trim() || "Untitled Course";

  // Parse resources and their file lists
  const resources: ScormResource[] = [];
  const resourceMap = new Map<string, string>();
  const allContentPages: string[] = [];

  doc.querySelectorAll("resource").forEach((res) => {
    const resId = res.getAttribute("identifier") || "";
    const href = res.getAttribute("href") || "";
    const scormType = res.getAttribute("adlcp:scormtype") || res.getAttribute("adlcp:scormType") || "";
    const files: string[] = [];

    res.querySelectorAll("file").forEach((f) => {
      const fileHref = f.getAttribute("href") || "";
      files.push(fileHref);
      // Collect HTML content pages (exclude shared/utility files, js, css, images)
      if (
        fileHref.endsWith(".html") &&
        !fileHref.startsWith("shared/") &&
        !fileHref.includes("assessment")
      ) {
        allContentPages.push(fileHref);
      }
    });

    resources.push({ identifier: resId, href, scormType, files });
    resourceMap.set(resId, href);
  });

  // Parse items
  const items: ScormItem[] = [];
  (orgEl?.querySelectorAll("item") || []).forEach((item) => {
    const refId = item.getAttribute("identifierref") || "";
    items.push({
      identifier: item.getAttribute("identifier") || "",
      title: item.querySelector(":scope > title")?.textContent?.trim() || "Untitled",
      resourceHref: resourceMap.get(refId) || "",
    });
  });

  return {
    identifier, version, scormVersion, title, items, resources,
    defaultOrganization: defaultOrg,
    contentPages: allContentPages,
  };
}

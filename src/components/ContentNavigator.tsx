import { useState } from "react";

interface ContentNavigatorProps {
  courseBasePath: string;
  pages: string[];
  title: string;
  resolveUrl: (relativePath: string) => string;
}

function titleFromPath(path: string): string {
  const filename = path.split("/").pop()?.replace(".html", "") || path;
  return filename.replace(/([a-z])([A-Z])/g, "$1 $2");
}

function groupByFolder(pages: string[]): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const page of pages) {
    const folder = page.split("/")[0] || "Other";
    if (!groups[folder]) groups[folder] = [];
    groups[folder].push(page);
  }
  return groups;
}

export function ContentNavigator({ pages, title, resolveUrl }: ContentNavigatorProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const groups = groupByFolder(pages);

  return (
    <div className="content-navigator">
      <div className="nav-sidebar">
        <h3>{title}</h3>
        {Object.entries(groups).map(([folder, folderPages]) => (
          <div key={folder} className="nav-group">
            <div className="nav-group-title">{folder}</div>
            {folderPages.map((page) => {
              const globalIndex = pages.indexOf(page);
              return (
                <button
                  key={page}
                  className={`nav-item ${globalIndex === currentIndex ? "active" : ""}`}
                  onClick={() => setCurrentIndex(globalIndex)}
                >
                  {titleFromPath(page)}
                </button>
              );
            })}
          </div>
        ))}
        <div className="nav-progress">
          {currentIndex + 1} / {pages.length}
        </div>
      </div>

      <div className="nav-content">
        <iframe
          className="scorm-iframe"
          src={resolveUrl(pages[currentIndex])}
          title={titleFromPath(pages[currentIndex])}
        />
        <div className="nav-controls">
          <button
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => i - 1)}
          >
            Previous
          </button>
          <button
            disabled={currentIndex === pages.length - 1}
            onClick={() => setCurrentIndex((i) => i + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

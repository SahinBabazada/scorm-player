import type { CourseSettings } from "../types";

interface Props {
  settings: CourseSettings;
  onUpdate: (settings: Partial<CourseSettings>) => void;
  onClose: () => void;
  onReset?: () => void;
}

export function CourseSettingsPanel({ settings, onUpdate, onClose, onReset }: Props) {
  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h3>Course Settings</h3>
          <button className="settings-close" onClick={onClose}>x</button>
        </div>

        <div className="settings-body">
          <label className="settings-field">
            <span>Course Title</span>
            <input
              type="text"
              className="editor-input"
              value={settings.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
            />
          </label>

          <label className="settings-field">
            <span>Description</span>
            <textarea
              className="editor-textarea"
              rows={3}
              value={settings.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Brief course description..."
            />
          </label>

          <label className="settings-field">
            <span>Passing Score (%)</span>
            <input
              type="number"
              className="editor-input"
              min={0}
              max={100}
              value={settings.passingScore}
              onChange={(e) => onUpdate({ passingScore: Number(e.target.value) })}
            />
            <span className="settings-hint">
              Score required to mark the course as "passed" (applies to quiz blocks)
            </span>
          </label>

          {onReset && (
            <div className="settings-field">
              <button
                className="settings-reset-btn"
                onClick={() => {
                  if (confirm("Reset course to default? All content will be lost.")) {
                    onReset();
                    onClose();
                  }
                }}
              >
                Reset Course
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

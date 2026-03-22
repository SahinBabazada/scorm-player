import { useRef } from "react";
import type { ThemeSettings } from "../types";

interface Props {
  theme: ThemeSettings;
  onUpdate: (theme: Partial<ThemeSettings>) => void;
  onClose: () => void;
}

const FONT_OPTIONS = [
  "Inter",
  "Georgia",
  "Merriweather",
  "Roboto",
  "Open Sans",
  "Lato",
  "Poppins",
  "Playfair Display",
];

const COLOR_PRESETS = [
  "#3b82f6", "#8b5cf6", "#06b6d4", "#10b981",
  "#f59e0b", "#ef4444", "#ec4899", "#6366f1",
];

export function ThemePanel({ theme, onUpdate, onClose }: Props) {
  const logoRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpdate({ logo: URL.createObjectURL(file), logoFile: file });
    }
  };

  const handleCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpdate({ coverImage: URL.createObjectURL(file), coverImageFile: file });
    }
  };

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel theme-panel" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h3>Theme Settings</h3>
          <button className="settings-close" onClick={onClose}>×</button>
        </div>

        <div className="settings-body">
          <div className="settings-field">
            <span>Accent Color</span>
            <div className="color-picker-row">
              <input
                type="color"
                value={theme.accentColor}
                onChange={(e) => onUpdate({ accentColor: e.target.value })}
                className="color-input"
              />
              <div className="color-presets">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c}
                    className={`color-swatch ${theme.accentColor === c ? "active" : ""}`}
                    style={{ background: c }}
                    onClick={() => onUpdate({ accentColor: c })}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="settings-field">
            <span>Font Family</span>
            <select
              className="editor-input"
              value={theme.fontFamily}
              onChange={(e) => onUpdate({ fontFamily: e.target.value })}
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div className="settings-field">
            <span>Logo</span>
            <input ref={logoRef} type="file" accept="image/*" hidden onChange={handleLogo} />
            {theme.logo ? (
              <div className="theme-image-preview">
                <img src={theme.logo} alt="Logo" />
                <button onClick={() => logoRef.current?.click()}>Change</button>
                <button onClick={() => onUpdate({ logo: "", logoFile: undefined })}>Remove</button>
              </div>
            ) : (
              <button className="theme-upload-btn" onClick={() => logoRef.current?.click()}>
                Upload Logo
              </button>
            )}
          </div>

          <div className="settings-field">
            <span>Cover Image</span>
            <input ref={coverRef} type="file" accept="image/*" hidden onChange={handleCover} />
            {theme.coverImage ? (
              <div className="theme-image-preview">
                <img src={theme.coverImage} alt="Cover" />
                <button onClick={() => coverRef.current?.click()}>Change</button>
                <button onClick={() => onUpdate({ coverImage: "", coverImageFile: undefined })}>Remove</button>
              </div>
            ) : (
              <button className="theme-upload-btn" onClick={() => coverRef.current?.click()}>
                Upload Cover Image
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

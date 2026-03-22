import { useRef } from "react";
import type { ImageTextBlock } from "../../types";

interface Props {
  block: ImageTextBlock;
  onChange: (data: Partial<ImageTextBlock>) => void;
}

export function ImageTextBlockEditor({ block, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onChange({ imageSrc: url, imageFile: file, imageAlt: file.name });
    }
  };

  return (
    <div className="image-text-editor">
      <div className="position-tabs">
        {(["left", "right"] as const).map((pos) => (
          <button
            key={pos}
            className={`style-tab-btn ${block.imagePosition === pos ? "active" : ""}`}
            onClick={() => onChange({ imagePosition: pos })}
          >
            Image {pos.charAt(0).toUpperCase() + pos.slice(1)}
          </button>
        ))}
      </div>

      <div className="image-text-split">
        <div className="image-text-img-side">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
          {block.imageSrc ? (
            <div className="image-preview-wrap">
              <img className="image-preview" src={block.imageSrc} alt={block.imageAlt} />
              <button className="image-change-btn" onClick={() => fileRef.current?.click()}>
                Change
              </button>
            </div>
          ) : (
            <div className="image-upload-zone" onClick={() => fileRef.current?.click()}>
              <div className="image-upload-icon">🖼</div>
              <span>Upload image</span>
            </div>
          )}
          <input
            className="editor-input"
            value={block.imageAlt}
            onChange={(e) => onChange({ imageAlt: e.target.value })}
            placeholder="Alt text"
          />
        </div>

        <div className="image-text-content-side">
          <textarea
            className="editor-textarea"
            value={block.html}
            onChange={(e) => onChange({ html: e.target.value })}
            placeholder="Enter text content..."
            rows={6}
          />
        </div>
      </div>
    </div>
  );
}

import { useRef } from "react";
import type { ImageBlock } from "../../types";

interface Props {
  block: ImageBlock;
  onChange: (data: Partial<ImageBlock>) => void;
}

export function ImageBlockEditor({ block, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file);
    onChange({ src: url, file, alt: block.alt || file.name });
  };

  return (
    <div className="image-block-editor">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {block.src ? (
        <div className="image-preview-wrap">
          <img src={block.src} alt={block.alt} className="image-preview" />
          <button
            className="image-change-btn"
            onClick={() => inputRef.current?.click()}
          >
            Change Image
          </button>
        </div>
      ) : (
        <div
          className="image-upload-zone"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith("image/")) handleFile(file);
          }}
        >
          <span className="image-upload-icon">+</span>
          <span>Click or drag an image here</span>
        </div>
      )}

      <input
        type="text"
        className="editor-input"
        placeholder="Alt text (describes the image)"
        value={block.alt}
        onChange={(e) => onChange({ alt: e.target.value })}
      />
    </div>
  );
}

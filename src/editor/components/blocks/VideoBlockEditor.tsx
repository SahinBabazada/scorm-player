import { useRef, useState } from "react";
import type { VideoBlock } from "../../types";

interface Props {
  block: VideoBlock;
  onChange: (data: Partial<VideoBlock>) => void;
}

export function VideoBlockEditor({ block, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"file" | "url">(block.src && !block.file ? "url" : "file");

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file);
    onChange({ src: url, file });
  };

  return (
    <div className="video-block-editor">
      <div className="video-mode-tabs">
        <button
          className={mode === "file" ? "active" : ""}
          onClick={() => setMode("file")}
        >
          Upload File
        </button>
        <button
          className={mode === "url" ? "active" : ""}
          onClick={() => setMode("url")}
        >
          Video URL
        </button>
      </div>

      {mode === "file" ? (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          {block.src && block.file ? (
            <div className="video-preview-wrap">
              <video src={block.src} controls className="video-preview" />
              <button
                className="image-change-btn"
                onClick={() => inputRef.current?.click()}
              >
                Change Video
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
                if (file && file.type.startsWith("video/")) handleFile(file);
              }}
            >
              <span className="image-upload-icon">+</span>
              <span>Click or drag a video here</span>
            </div>
          )}
        </>
      ) : (
        <>
          <input
            type="url"
            className="editor-input"
            placeholder="https://example.com/video.mp4"
            value={block.file ? "" : block.src}
            onChange={(e) => onChange({ src: e.target.value, file: undefined })}
          />
          {block.src && !block.file && (
            <video src={block.src} controls className="video-preview" />
          )}
        </>
      )}
    </div>
  );
}

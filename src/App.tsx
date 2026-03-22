import { useState, useRef, useCallback } from "react";
import { ScormPlayer } from "./components/ScormPlayer";
import {
  extractScormZip,
  releaseUploadedCourse,
  type UploadedCourse,
} from "./lib/scorm-uploader";
import { EditorPage } from "./editor/EditorPage";
import "./App.css";

interface Course {
  id: string;
  name: string;
  version: string;
  path: string;
  type: "sample" | "uploaded";
  uploaded?: UploadedCourse;
}

const SAMPLE_COURSES: Course[] = [
  {
    id: "scorm12-runtime",
    name: "Golf Explained - Runtime Basic Calls",
    path: "/scorm-samples/scorm12-runtime",
    version: "1.2",
    type: "sample",
  },
  {
    id: "scorm12-single",
    name: "Golf Explained - Single SCO",
    path: "/scorm-samples/scorm12-single",
    version: "1.2",
    type: "sample",
  },
  {
    id: "scorm2004-single",
    name: "Golf Explained - SCORM 2004",
    path: "/scorm-samples/scorm2004-single",
    version: "2004",
    type: "sample",
  },
];

function App() {
  const [view, setView] = useState<"home" | "editor">("home");
  const [courses, setCourses] = useState<Course[]>(SAMPLE_COURSES);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedCourse = courses.find((c) => c.id === selectedId) || null;

  const handleUpload = useCallback(
    async (file: File) => {
      if (!file.name.toLowerCase().endsWith(".zip")) {
        setUploadError("Please upload a .zip file containing SCORM content");
        return;
      }

      setUploadError("");
      setUploading(true);

      try {
        const uploaded = await extractScormZip(file);
        const course: Course = {
          id: uploaded.id,
          name: uploaded.name,
          version: uploaded.version,
          path: uploaded.basePath,
          type: "uploaded",
          uploaded,
        };
        setCourses((prev) => [...prev, course]);
        setSelectedId(course.id);
      } catch (err) {
        setUploadError(
          `Failed to extract SCORM package: ${err instanceof Error ? err.message : err}`
        );
      } finally {
        setUploading(false);
      }
    },
    []
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const removeCourse = (id: string) => {
    const course = courses.find((c) => c.id === id);
    if (course?.uploaded) releaseUploadedCourse(course.uploaded);
    setCourses((prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  if (view === "editor") {
    return <EditorPage onBack={() => setView("home")} />;
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="app-brand">
          <div className="app-logo">S</div>
          <div>
            <h1>SCORM Player</h1>
            <p>Test and debug SCORM 1.2 & 2004 packages</p>
          </div>
        </div>
        <button className="create-course-btn" onClick={() => setView("editor")}>
          + Create Course
        </button>
      </header>

      {/* Upload zone */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".zip"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      {!selectedId && (
        <>
          <div
            className={`upload-zone ${dragging ? "dragging" : ""}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <div className="upload-icon">+</div>
            <h3>Upload SCORM Package</h3>
            <p>
              Drag & drop a .zip file here or{" "}
              <span className="browse-link">browse files</span>
            </p>
          </div>

          {uploading && (
            <div className="upload-progress">
              <div className="upload-spinner" />
              <span>Extracting SCORM package...</span>
            </div>
          )}

          {uploadError && (
            <div className="upload-error">
              <span>!</span> {uploadError}
            </div>
          )}
        </>
      )}

      {/* Course list */}
      {!selectedId && (
        <>
          <div className="section-title">Sample Courses</div>
          <div className="course-grid">
            {courses
              .filter((c) => c.type === "sample")
              .map((course) => (
                <button
                  key={course.id}
                  className={`course-card ${selectedId === course.id ? "active" : ""}`}
                  onClick={() => setSelectedId(course.id)}
                >
                  <div className="course-card-icon sample">
                    {course.version === "2004" ? "4" : "12"}
                  </div>
                  <span className="course-name">{course.name}</span>
                  <div className="course-meta">
                    <span className={`course-badge ${course.version === "2004" ? "v2004" : "v12"}`}>
                      SCORM {course.version}
                    </span>
                  </div>
                </button>
              ))}
          </div>

          {courses.some((c) => c.type === "uploaded") && (
            <>
              <div className="section-title">Uploaded Courses</div>
              <div className="course-grid">
                {courses
                  .filter((c) => c.type === "uploaded")
                  .map((course) => (
                    <button
                      key={course.id}
                      className={`course-card ${selectedId === course.id ? "active" : ""}`}
                      onClick={() => setSelectedId(course.id)}
                    >
                      <button
                        className="remove-btn"
                        onClick={(e) => { e.stopPropagation(); removeCourse(course.id); }}
                        title="Remove course"
                      >
                        x
                      </button>
                      <div className="course-card-icon uploaded">U</div>
                      <span className="course-name">{course.name}</span>
                      <div className="course-meta">
                        <span className={`course-badge ${course.version === "2004" ? "v2004" : "v12"}`}>
                          SCORM {course.version}
                        </span>
                        <span className="course-badge uploaded-tag">Uploaded</span>
                      </div>
                    </button>
                  ))}
              </div>
            </>
          )}
        </>
      )}

      {/* Player */}
      {selectedCourse && (
        <ScormPlayer
          key={selectedCourse.id}
          courseBasePath={selectedCourse.path}
          courseName={selectedCourse.name}
          uploadedCourse={selectedCourse.uploaded}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

export default App;

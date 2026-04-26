import { useState, useRef } from "react";
import ImageGrid from "./ImageGrid";
import StatusMessage from "./StatusMessage";
import ImageEditor from "./ImageEditor"; // Import the editor
import { useImageList } from "../hooks/useImageList";
import { analyzeImages } from "../api/analyze";
import "./UploadTab.css";

function UploadIcon() {
  return (
    <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
      <rect width="38" height="38" rx="10" fill="rgba(124,109,250,0.12)" />
      <path
        d="M19 25V13M19 13L14 18M19 13L24 18"
        stroke="#a78bfa"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 27H26" stroke="#a78bfa" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function UploadTab({ onResults }) {
  // Destructure setImages from your updated hook
  const { images, add, remove, clear, setImages } = useImageList(); 
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null); 
  const fileInputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    add(e.dataTransfer.files);
  };

  /**
   * Logic to save the cropped image back into our list
   */
  const handleSaveEdit = (newBlob) => {
    setImages((prev) => {
      const updated = [...prev];
      const oldItem = updated[editingIndex];

      // 1. Revoke the old URL to prevent memory leaks
      URL.revokeObjectURL(oldItem.url);

      // 2. Create new URL and File object
      const newUrl = URL.createObjectURL(newBlob);
      // We convert the Blob back to a File so the API 'analyzeImages' works as before
      const newFile = new File([newBlob], oldItem.name, { type: "image/jpeg" });

      updated[editingIndex] = {
        ...oldItem,
        file: newFile,
        url: newUrl,
      };
      return updated;
    });

    setEditingIndex(null);
  };

  const handleAnalyze = async () => {
    if (!images.length) return;
    setStatus({ type: "loading", text: "Sending to FastAPI…" });
    try {
      const results = await analyzeImages(images.map((i) => i.file));
      onResults(results);
      setStatus({ type: "success", text: `Done — ${results.length} image(s) processed.` });
    } catch (err) {
      setStatus({ type: "error", text: err.message || "Request failed." });
    }
  };

  return (
    <div className="upload-tab-container">
      {/* 1. The Editor Overlay (Conditionally rendered) */}
      {editingIndex !== null && images[editingIndex] && (
        <ImageEditor
          image={images[editingIndex]}
          onSave={handleSaveEdit}
          onCancel={() => setEditingIndex(null)}
        />
      )}

      {/* 2. Drop zone */}
      <div
        className={`upload-zone ${drag ? "drag" : ""}`}
        onClick={() => fileInputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
      >
        <span className="upload-icon">
          <UploadIcon />
        </span>
        <h3>Drop images here</h3>
        <p>or click to browse — JPG, PNG, WEBP</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => { add(e.target.files); e.target.value = ""; }}
        />
      </div>

      {/* 3. Preview Section */}
      {images.length > 0 && (
        <div className="preview-section">
          <div className="preview-header">
            <span className="section-label">
              {images.length} image{images.length !== 1 ? "s" : ""} ready
            </span>
            <button className="clear-small" onClick={clear}>
              clear all
            </button>
          </div>
          {/* CRITICAL: Pass onImageClick here */}
          <ImageGrid 
            images={images} 
            onRemove={remove} 
            onImageClick={(index) => setEditingIndex(index)}
          />
        </div>
      )}

      {/* 4. Action bar */}
      <div className="action-bar">
        <StatusMessage status={status} />
        <button
          className="btn btn-primary"
          disabled={images.length === 0 || status?.type === "loading"}
          onClick={handleAnalyze}
        >
          {status?.type === "loading" ? (
            <><span className="spin" />Analyzing…</>
          ) : (
            <>🚀 Analyze {images.length > 0 ? `${images.length} ` : ""}Images</>
          )}
        </button>
      </div>
    </div>
  );
}
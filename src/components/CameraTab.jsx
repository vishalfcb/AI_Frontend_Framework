import { useState } from "react";
import ImageGrid from "./ImageGrid";
import StatusMessage from "./StatusMessage";
import ImageEditor from "./ImageEditor"; // 1. Import the editor
import { useCamera } from "../hooks/useCamera";
import { analyzeImages } from "../api/analyze";
import "./CameraTab.css";

export default function CameraTab({ onResults }) {
  const {
    videoRef,
    canvasRef,
    streaming,
    capturedImages,
    setCapturedImages, // Make sure to export/destructure this from hook or use a setter logic
    error,
    start,
    stop,
    capture,
    removeImage,
    clearAll,
  } = useCamera();

  const [status, setStatus] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null); // Track WHICH image is being edited

  // 2. Handle the "Save" from the editor
  const handleSaveEdit = (newBlob) => {
    const newUrl = URL.createObjectURL(newBlob);
    const editedImage = {
      blob: newBlob,
      url: newUrl,
      name: `edited_${Date.now()}.jpg`,
    };

    // Replace the old image at the specific index
    const updatedList = [...capturedImages];
    // Clean up the old URL to prevent memory leaks
    URL.revokeObjectURL(updatedList[editingIndex].url);
    updatedList[editingIndex] = editedImage;

    // You might need to update your hook to expose setCapturedImages 
    // or add an updateImage(index, newImageData) function to the hook.
    setCapturedImages(updatedList); 
    setEditingIndex(null);
  };

  const handleAnalyze = async () => {
    if (capturedImages.length === 0) return;
    setStatus({ type: "loading", text: `Analyzing ${capturedImages.length} images...` });
    try {
      const blobs = capturedImages.map((img) => img.blob);
      const names = capturedImages.map((img) => img.name);
      const results = await analyzeImages(blobs, names);
      onResults(results);
      setStatus({ type: "success", text: `Success! ${results.length} processed.` });
    } catch (err) {
      setStatus({ type: "error", text: err.message || "Request failed." });
    }
  };

  return (
    <div className="camera-tab-container">
      {/* 3. Render the Editor Overlay if an index is selected */}
      {editingIndex !== null && (
        <ImageEditor
          image={capturedImages[editingIndex]}
          onSave={handleSaveEdit}
          onCancel={() => setEditingIndex(null)}
        />
      )}

      <div className="camera-wrap">
        <video ref={videoRef} style={{ display: streaming ? "block" : "none" }} playsInline muted />
        <canvas ref={canvasRef} style={{ display: "none" }} />
        {streaming && <button className="capture-ring" onClick={capture} />}
      </div>

      {capturedImages.length > 0 && (
        <div className="cam-preview-section">
          <div className="section-header">
            <span className="section-label">Captures ({capturedImages.length})</span>
            <button className="btn-text" onClick={clearAll}>Clear All</button>
          </div>
          <ImageGrid
            images={capturedImages}
            onRemove={(index) => removeImage(index)}
            onImageClick={(index) => setEditingIndex(index)} // 4. Trigger editor on click
            minCardWidth="150px"
          />
        </div>
      )}

      <div className="cam-action-bar">
        {(status || error) && <StatusMessage status={status || { type: "error", text: error }} />}
        <div className="cam-btn-row">
          {!streaming ? (
            <button className="btn btn-primary" onClick={start}>📷 Start Camera</button>
          ) : (
            <button className="btn btn-outline" onClick={stop}>✕ Stop Camera</button>
          )}

          {capturedImages.length > 0 && (
            <button className="btn btn-primary" onClick={handleAnalyze} disabled={status?.type === "loading"}>
              {status?.type === "loading" ? "Analyzing..." : `🚀 Analyze (${capturedImages.length})`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
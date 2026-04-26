import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import "./ImageEditor.css";

/**
 * @param {{ 
 * image: { url: string, name: string }, 
 * onSave: (croppedBlob: Blob) => void, 
 * onCancel: () => void 
 * }} props
 */
export default function ImageEditor({ image, onSave, onCancel }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(1); // 1 = Square
  const [shape, setShape] = useState("rect"); // 'rect' or 'round'
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((_, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleSave = async () => {
    try {
      const croppedBlob = await getCroppedImg(image.url, croppedAreaPixels, shape);
      onSave(croppedBlob);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="editor-overlay">
      <div className="editor-modal">
        <div className="cropper-container">
          <Cropper
            image={image.url}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            cropShape={shape}
            showGrid={true}
            onCropChange={setCrop}
            onCropComplete={onCropComplete}
            onZoomChange={setZoom}
          />
        </div>

        <div className="editor-controls">
          <div className="control-group">
            <label>Shape:</label>
            <button className={shape === 'rect' ? 'active' : ''} onClick={() => {setShape('rect'); setAspect(16/9)}}>Rectangle</button>
            <button className={shape === 'round' ? 'active' : ''} onClick={() => {setShape('round'); setAspect(1)}}>Circle</button>
          </div>

          <div className="control-group">
            <label>Zoom:</label>
            <input 
              type="range" 
              min={1} max={3} step={0.01} 
              value={zoom} 
              onChange={(e) => setZoom(e.target.value)} 
            />
          </div>

          <div className="action-btns">
            <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>Apply Crop</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Canvas utility to generate the final image
 */
async function getCroppedImg(imageSrc, pixelCrop, shape) {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => (image.onload = resolve));

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  // If circular, we clip the canvas
  if (shape === "round") {
    ctx.beginPath();
    ctx.arc(
      pixelCrop.width / 2,
      pixelCrop.height / 2,
      pixelCrop.width / 2,
      0,
      2 * Math.PI
    );
    ctx.clip();
  }

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.95);
  });
}
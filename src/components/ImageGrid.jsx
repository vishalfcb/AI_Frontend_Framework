import React from "react";
import "./ImageGrid.css";

/**
 * @param {{
 * images: Array<{ url: string, name: string }>,
 * onRemove: (index: number) => void,
 * onImageClick: (index: number) => void,
 * minCardWidth?: string,
 * thumbRatio?: string
 * }} props
 */
export default function ImageGrid({
  images,
  onRemove,
  onImageClick,
  minCardWidth = "150px",
  thumbRatio = "1/1",
}) {
  if (!images || images.length === 0) return null;

  return (
    <div
      className="img-grid"
      style={{ 
        gridTemplateColumns: `repeat(auto-fill, minmax(${minCardWidth}, 1fr))` 
      }}
    >
      {images.map((img, i) => (
        <ImageCard
          key={img.url + i}
          url={img.url}
          name={img.name}
          thumbRatio={thumbRatio}
          onRemove={() => onRemove(i)}
          onClick={() => onImageClick(i)}
        />
      ))}
    </div>
  );
}

/**
 * Internal Card component to handle event propagation
 */
function ImageCard({ url, name, thumbRatio, onRemove, onClick }) {
  return (
    <div className="img-card">
      <div 
        className="img-thumb-wrap" 
        style={{ aspectRatio: thumbRatio }}
        onClick={onClick}
      >
        <img src={url} alt={name} loading="lazy" />
        <div className="img-card-overlay">
          <span className="edit-icon">✎</span>
          <span>Edit / Crop</span>
        </div>
      </div>
      
      <div className="img-card-info">
        <span className="img-name-label" title={name}>{name}</span>
        <button 
          className="img-remove-btn" 
          title="Delete image"
          onClick={(e) => {
            e.stopPropagation(); // CRITICAL: Prevents editor from opening
            onRemove();
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
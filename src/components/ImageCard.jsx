import "./ImageCard.css";

/**
 * @param {{
 *   url: string,
 *   name: string,
 *   onRemove?: () => void,
 *   thumbRatio?: string   // e.g. "4/3" or "16/10"
 * }} props
 */
export default function ImageCard({ url, name, onRemove, thumbRatio = "4/3" }) {
  return (
    <div className="img-card">
      <div className="img-card-thumb" style={{ aspectRatio: thumbRatio }}>
        <img src={url} alt={name} />
        {onRemove && (
          <button
            className="remove-btn"
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            title="Remove"
          >
            ✕
          </button>
        )}
      </div>
      <div className="img-card-name">{name}</div>
    </div>
  );
}

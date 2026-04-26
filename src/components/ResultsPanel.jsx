import { resolveImageUrl } from "../api/analyze";
import "./ResultsPanel.css";

/**
 * @param {{
 *   results: Array,
 *   onClear: () => void
 * }} props
 */
export default function ResultsPanel({ results, onClear }) {
  const visible = results.length > 0;

  return (
    <aside className={`results-panel ${visible ? "visible" : ""}`}>
      <div className="results-inner">
        <div className="results-header">
          <div className="results-title-row">
            <span className="section-label">Results</span>
            <span className="count-badge">{results.length}</span>
          </div>
          <button className="clear-small" onClick={onClear}>
            clear all
          </button>
        </div>

        {results.map((r) => (
          <div key={r.id} className="result-item">
            {r.image_url && (
              <img
                className="result-img"
                src={resolveImageUrl(r.image_url)}
                alt={r.filename || "result"}
              />
            )}
            <div className="result-body">
              {r.filename && <div className="result-filename">{r.filename}</div>}
              <div className="result-analysis">
                {r.analysis || r.message || JSON.stringify(r)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

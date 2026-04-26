import "./StatusMessage.css";

/**
 * @param {{ status: { type: 'loading'|'success'|'error', text: string } | null }} props
 */
export default function StatusMessage({ status }) {
  if (!status) return null;

  return (
    <div className={`status status-${status.type}`}>
      {status.type === "loading" && <span className="spin" />}
      {status.text}
    </div>
  );
}

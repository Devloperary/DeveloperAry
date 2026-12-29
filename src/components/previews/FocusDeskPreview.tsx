export function FocusDeskPreview() {
  return (
    <div className="preview-focus" style={{ height: "100%" }}>
      <div className="preview-label">focus session 3/4</div>
      <div className="ring-wrap">
        <svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
          <circle cx="75" cy="75" r="50" fill="none" stroke="#232323" strokeWidth="7" />
          <circle cx="75" cy="75" r="50" fill="none" stroke="var(--hot)" strokeWidth="7" strokeDasharray="220 314" transform="rotate(-90 75 75)" />
        </svg>
        <strong>17:24</strong>
      </div>
      <div className="label">tasks 5/8</div>
    </div>
  );
}

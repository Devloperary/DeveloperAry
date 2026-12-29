export function AttendlyPreview() {
  return (
    <div className="preview-attendly" style={{ height: "100%" }}>
      <div className="preview-label">bunk planner</div>
      <div className="preview-attendly-bars">
        <div style={{ width: "88%" }}>DSA 88%</div>
        <div>DBMS 79%</div>
        <div>EE 74%</div>
      </div>
      <span className="safe-bunk">safe to bunk: 2</span>
    </div>
  );
}

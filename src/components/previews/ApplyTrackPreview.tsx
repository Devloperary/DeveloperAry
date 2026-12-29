export function ApplyTrackPreview() {
  const absent = new Set([2, 10, 20]);
  return (
    <div className="preview-apply" style={{ height: "100%" }}>
      <div className="preview-label">timetable · week 14</div>
      <div className="attendance-grid">
        {Array.from({ length: 24 }, (_, index) => <i className={absent.has(index) ? "absent" : ""} key={index} />)}
      </div>
      <div className="preview-attendance"><span>Attendance</span><strong>82%</strong></div>
    </div>
  );
}

import { ImageResponse } from "next/og";

export const alt = "Ary Patel, full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundImage: "linear-gradient(#070816, #211333 55%, #93322c)", color: "#fff3df" }}>
        <div style={{ position: "absolute", right: 90, top: 100, width: 400, height: 400, borderRadius: 400, backgroundImage: "linear-gradient(#ff7444, #de3a25)" }} />
        <div style={{ position: "absolute", left: 80, bottom: 70, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 140 }}>Ary Patel</div>
          <div style={{ fontSize: 40 }}>Full-stack developer · SVNIT Surat</div>
        </div>
      </div>
    ),
    size
  );
}
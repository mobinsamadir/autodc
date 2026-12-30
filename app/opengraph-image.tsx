import { ImageResponse } from "next/og";

export const alt = "AutoDC";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#4F46E5",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 72, fontWeight: 700 }}>AutoDC</div>
        <div style={{ fontSize: 32, marginTop: 16 }}>Automate your social replies with AI</div>
      </div>
    ),
    { ...size }
  );
}
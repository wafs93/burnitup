import { ImageResponse } from "next/og";

export const alt = "BURN IT UP! More than fitness. It's a movement.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 72,
          background: "radial-gradient(60% 70% at 80% 70%, rgba(232,35,26,0.7), #070707 70%)",
          color: "#f5f2ed",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 8, color: "#e8231a", fontWeight: 700 }}>A FIT FOR PURPOSE WELLNESS INITIATIVE</div>
        <div style={{ fontSize: 132, fontWeight: 900, lineHeight: 0.9, marginTop: 20, letterSpacing: -2 }}>BURN IT UP!</div>
        <div style={{ fontSize: 44, fontWeight: 700, marginTop: 24 }}>MORE THAN FITNESS. IT&apos;S A MOVEMENT.</div>
      </div>
    ),
    size
  );
}

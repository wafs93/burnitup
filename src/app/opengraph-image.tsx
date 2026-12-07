import { ImageResponse } from "next/og";

export const alt = "Fit For Purpose Wellness Initiative. Building healthier people. Stronger communities.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Temporary share image in the temporary parent palette. Replace colours when the official brand is supplied. */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#f5f2ec",
          color: "#13201b",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 40, letterSpacing: 1 }}>FIT FOR PURPOSE</div>
          <div style={{ fontSize: 18, letterSpacing: 8, marginTop: 6, fontFamily: "sans-serif", opacity: 0.7 }}>WELLNESS INITIATIVE</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.02 }}>Building healthier people.</div>
          <div style={{ fontSize: 76, lineHeight: 1.02, color: "#1e4d40" }}>Stronger communities.</div>
          <div style={{ fontSize: 24, marginTop: 28, fontFamily: "sans-serif", opacity: 0.7 }}>A not-for-profit wellness initiative. Home of BURN IT UP!</div>
        </div>
      </div>
    ),
    size
  );
}

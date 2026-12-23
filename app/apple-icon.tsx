import { ImageResponse } from "next/og";

import { MARK_PATH, MARK_VIEWBOX } from "@/lib/brand-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Next's apple-icon convention only accepts raster formats, so the logo is
// rasterised here rather than shipped as the SVG used for `icon.svg`.
export default function AppleIcon(): ImageResponse {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#2B2FF0",
      }}
    >
      <svg width="128" height="126" viewBox={MARK_VIEWBOX}>
        <path d={MARK_PATH} fill="#fff" />
      </svg>
    </div>,
    size
  );
}

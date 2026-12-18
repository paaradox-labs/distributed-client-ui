import { ImageResponse } from "next/og"

export const alt = "Papa Pizza"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    <div style={{
      display: "flex", width: "100%", height: "100%", alignItems: "center",
      justifyContent: "center", background: "#fffdf8", color: "#bd3622",
      fontSize: 132, fontWeight: 700, fontStyle: "italic", letterSpacing: "-6px",
    }}>Papa Pizza</div>, size
  )
}

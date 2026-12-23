import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PRICING } from "@/lib/site";

export const alt = "WHODUNNIT? The Great Kiwi Murder Mystery: personalised murder mystery party games";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const display = await readFile(join(process.cwd(), "src/fonts/AbrilFatface-Regular.ttf"));
  const body = await readFile(join(process.cwd(), "src/fonts/PT_Sans-Web-Regular.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #14332a 0%, #091a14 100%)",
          color: "#faf6ee",
          fontFamily: "Body",
          borderBottom: "14px solid #9e2a2b",
        }}
      >
        <div style={{ fontFamily: "Display", fontSize: 110, lineHeight: 1.05, letterSpacing: 2 }}>WHODUNNIT?</div>
        <div style={{ fontSize: 30, letterSpacing: 6, marginTop: 14, color: "#e5be67", textTransform: "uppercase" }}>
          The Great Kiwi Murder Mystery
        </div>
        <div style={{ fontSize: 38, marginTop: 24, maxWidth: 940, color: "#f0e8d7" }}>
          Personalised whodunnits written around your real guests, their photos and your family in-jokes.
        </div>
        <div style={{ fontSize: 28, marginTop: 42, color: "#e5be67" }}>
          {`${PRICING.onSale ? `${PRICING.saleName}: ` : "From "}${PRICING.singleLabel} · All ${PRICING.storyCount} for ${PRICING.bundleLabel} · 6 to 20 guests`}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Display", data: display, style: "normal", weight: 400 },
        { name: "Body", data: body, style: "normal", weight: 400 },
      ],
    },
  );
}

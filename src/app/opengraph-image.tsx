import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Cast of Suspects: personalised New Zealand murder mystery party games";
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
        <div style={{ fontSize: 26, letterSpacing: 6, color: "#e5be67", textTransform: "uppercase" }}>
          Aotearoa New Zealand · Murder Mystery Party Kits
        </div>
        <div style={{ fontFamily: "Display", fontSize: 102, lineHeight: 1.05, marginTop: 20 }}>Cast of Suspects</div>
        <div style={{ fontSize: 38, marginTop: 24, maxWidth: 940, color: "#f0e8d7" }}>
          Personalised whodunnits written around your real guests, their photos and your family in-jokes.
        </div>
        <div style={{ fontSize: 28, marginTop: 42, color: "#e5be67" }}>
          From NZ$19.99 · Print tonight · 6 to 16 guests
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

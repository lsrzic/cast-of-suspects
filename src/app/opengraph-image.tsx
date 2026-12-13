import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Cast of Suspects: personalised murder mystery party games";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const display = await readFile(join(process.cwd(), "src/fonts/AbrilFatface-Regular.ttf"));
  const body = await readFile(join(process.cwd(), "src/fonts/PT_Sans-Web-Regular.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#2a1024", color: "#fbf7ef", fontFamily: "Body" }}>
        <div style={{ fontSize: 28, letterSpacing: 6, color: "#b8892d", textTransform: "uppercase" }}>You are invited to a murder</div>
        <div style={{ fontFamily: "Display", fontSize: 104, lineHeight: 1.05, marginTop: 20 }}>Cast of Suspects</div>
        <div style={{ fontSize: 40, marginTop: 24, maxWidth: 900 }}>Murder mystery party kits written around your real guests, their photos and your family in-jokes.</div>
        <div style={{ fontSize: 28, marginTop: 40, color: "#b8892d" }}>Made in Aotearoa · Print tonight · 6 to 16 guests</div>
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

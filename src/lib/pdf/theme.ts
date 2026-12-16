import { Font, StyleSheet } from "@react-pdf/renderer";
import path from "path";

const dir = path.join(process.cwd(), "public", "fonts");
let registered = false;

/**
 * Kit type, matching the Pūkeko Bay preview design:
 * Playfair Display for headings, Lora for story text and italic ledes,
 * DM Sans for instructions, and DM Mono for small labels.
 * All four are SIL Open Font License.
 */
export function registerFonts() {
  if (registered) return;
  Font.register({
    family: "Sans",
    fonts: [
      { src: path.join(dir, "DMSans-Regular.ttf") },
      { src: path.join(dir, "DMSans-Medium.ttf"), fontWeight: 500 },
      { src: path.join(dir, "DMSans-Bold.ttf"), fontWeight: 700 },
      { src: path.join(dir, "DMSans-Italic.ttf"), fontStyle: "italic" },
      { src: path.join(dir, "DMSans-BoldItalic.ttf"), fontWeight: 700, fontStyle: "italic" },
    ],
  });
  Font.register({
    family: "Display",
    fonts: [{ src: path.join(dir, "PlayfairDisplay-Bold.ttf") }, { src: path.join(dir, "PlayfairDisplay-Bold.ttf"), fontWeight: 700 }],
  });
  Font.register({
    family: "Serif",
    fonts: [
      { src: path.join(dir, "Lora-Regular.ttf") },
      { src: path.join(dir, "Lora-Italic.ttf"), fontStyle: "italic" },
    ],
  });
  Font.register({ family: "Mono", fonts: [{ src: path.join(dir, "DMMono-Regular.ttf") }] });
  Font.registerHyphenationCallback((w) => [w]);
  registered = true;
}

/** Calm paper, deep bush green, and a muted rust for small labels. */
export const C = {
  ink: "#1d2622",
  green: "#143e32",
  greenSoft: "#3f5f54",
  rust: "#9c3b2f",
  gold: "#d9a531", // only for the logo's magnifying glass
  paper: "#fffef9",
  beige: "#f8f2e2",
  mint: "#eaf1ea",
  muted: "#5e6a64",
  rule: "#143e32",
  ruleSoft: "#c9cfc9",
  dotted: "#7d8a83",
  // older names, kept so nothing else breaks
  paperSoft: "#f8f2e2",
  paperDeep: "#f8f2e2",
  card: "#fffef9",
  line: "#c9cfc9",
  lineSoft: "#e3e6e1",
  redText: "#9c3b2f",
  goldText: "#9c3b2f",
  plum: "#143e32",
};

export const PAD_X = 40;

export const s = StyleSheet.create({
  page: {
    paddingTop: 76,
    paddingBottom: 62,
    paddingHorizontal: PAD_X,
    fontFamily: "Sans",
    fontSize: 11,
    color: C.ink,
    backgroundColor: C.paper,
    lineHeight: 1.5,
  },
  kicker: { fontFamily: "Mono", fontSize: 7.5, letterSpacing: 0.8, textTransform: "uppercase", color: C.rust, lineHeight: 1.3, marginBottom: 8 },
  label: { fontFamily: "Mono", fontSize: 7.5, letterSpacing: 0.6, textTransform: "uppercase", color: C.rust, lineHeight: 1.35 },
  h1: { fontFamily: "Display", fontSize: 36, color: C.green, lineHeight: 1.12, marginBottom: 6 },
  h2: { fontFamily: "Display", fontSize: 19, color: C.green, lineHeight: 1.2, marginTop: 16, marginBottom: 6 },
  h3: { fontFamily: "Display", fontSize: 13.5, color: C.green, lineHeight: 1.25 },
  lede: { fontFamily: "Serif", fontStyle: "italic", fontSize: 14.5, color: C.green, lineHeight: 1.45, marginBottom: 8 },
  story: { fontFamily: "Serif", fontSize: 12, lineHeight: 1.55, color: C.ink, marginBottom: 8 },
  p: { marginBottom: 7 },
  muted: { color: C.muted },
  small: { fontSize: 9.5, color: C.muted, lineHeight: 1.45 },
  italic: { fontStyle: "italic" },
  bold: { fontWeight: 700 },

  readAloud: { backgroundColor: C.mint, paddingVertical: 11, paddingHorizontal: 14, marginVertical: 6 },
  readAloudText: { fontFamily: "Serif", fontSize: 11.5, lineHeight: 1.55, color: C.ink },

  rule: { borderBottomWidth: 0.75, borderBottomColor: C.rule, marginVertical: 14 },
  ruleSoft: { borderBottomWidth: 0.5, borderBottomColor: C.ruleSoft, marginVertical: 12 },
  panel: { backgroundColor: C.beige, paddingVertical: 12, paddingHorizontal: 14, marginVertical: 8 },
  cut: { borderWidth: 0.8, borderStyle: "dashed", borderColor: C.dotted, padding: 12, marginBottom: 10 },

  header: {
    position: "absolute",
    top: 26,
    left: PAD_X,
    right: PAD_X,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.rule,
  },
  headerDoc: { fontFamily: "Mono", fontSize: 7.5, color: C.greenSoft, letterSpacing: 0.6, textTransform: "uppercase" },
  footer: {
    position: "absolute",
    bottom: 24,
    left: PAD_X,
    right: PAD_X,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 7,
    borderTopWidth: 0.5,
    borderTopColor: C.ruleSoft,
    fontFamily: "Mono",
    fontSize: 7,
    letterSpacing: 0.6,
    color: C.green,
    textTransform: "uppercase",
  },
});

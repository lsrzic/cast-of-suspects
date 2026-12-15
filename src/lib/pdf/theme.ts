import { Font, StyleSheet } from "@react-pdf/renderer";
import path from "path";

const dir = path.join(process.cwd(), "public", "fonts");
let registered = false;

/**
 * Pōhutukawa Summer type, matching the website's "Magazine" pairing:
 * DM Serif Display for headings, DM Sans for everything you read,
 * and PT Serif for in-story text (read-aloud scenes, evidence, the newspaper).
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
    fonts: [
      { src: path.join(dir, "DMSerifDisplay-Regular.ttf") },
      { src: path.join(dir, "DMSerifDisplay-Italic.ttf"), fontStyle: "italic" },
    ],
  });
  Font.register({
    family: "Serif",
    fonts: [
      { src: path.join(dir, "PT_Serif-Web-Regular.ttf") },
      { src: path.join(dir, "PT_Serif-Web-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.registerHyphenationCallback((w) => [w]);
  registered = true;
}

/** The website's Pōhutukawa Summer palette (src/app/globals.css). */
export const C = {
  ink: "#16221b",
  green: "#1d4a35", // pounamu / bush green
  greenDark: "#143826",
  greenDeeper: "#0b2419",
  gold: "#c98f0a", // kōwhai
  goldLight: "#f3b61f",
  goldText: "#8a6208", // kōwhai darkened so small text stays readable on paper
  red: "#c8102e", // pōhutukawa
  redText: "#a50e27",
  paper: "#fbf7ee",
  paperDeep: "#f4ead2",
  paperSoft: "#f8f1e2",
  card: "#fffdf8",
  muted: "#5d6a63",
  line: "#e2d6b8",
  lineSoft: "#ece3cd",
  // legacy name kept for older imports
  plum: "#1d4a35",
};

export const PAD_X = 50;

export const s = StyleSheet.create({
  page: {
    paddingTop: 66,
    paddingBottom: 64,
    paddingHorizontal: PAD_X,
    fontFamily: "Sans",
    fontSize: 10.5,
    color: C.ink,
    backgroundColor: C.paper,
    lineHeight: 1.5,
  },
  h1: { fontFamily: "Display", fontSize: 30, color: C.green, lineHeight: 1.12, marginBottom: 6 },
  h2: { fontFamily: "Display", fontSize: 19, color: C.green, lineHeight: 1.2, marginTop: 18, marginBottom: 8 },
  h3: { fontFamily: "Sans", fontWeight: 700, fontSize: 11, color: C.green, lineHeight: 1.35, marginTop: 12, marginBottom: 4 },
  kicker: { fontFamily: "Sans", fontWeight: 700, fontSize: 7.5, letterSpacing: 1.6, textTransform: "uppercase", color: C.goldText, lineHeight: 1.3, marginBottom: 8 },
  label: { fontFamily: "Sans", fontWeight: 700, fontSize: 7, letterSpacing: 1.3, textTransform: "uppercase", color: C.goldText, lineHeight: 1.3 },
  p: { marginBottom: 7 },
  lede: { fontSize: 12, color: C.muted, lineHeight: 1.45, marginBottom: 8 },
  muted: { color: C.muted },
  small: { fontSize: 9, color: C.muted, lineHeight: 1.45 },
  italic: { fontStyle: "italic" },
  bold: { fontWeight: 700 },

  readAloud: {
    backgroundColor: C.paperSoft,
    borderLeftWidth: 2.5,
    borderLeftColor: C.gold,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginVertical: 6,
  },
  readAloudText: { fontFamily: "Serif", fontSize: 11.5, lineHeight: 1.55, color: C.ink },

  bullet: { flexDirection: "row", marginBottom: 4 },
  bulletDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.gold, marginTop: 5.5, marginRight: 9 },
  bulletText: { flex: 1 },

  rule: { borderBottomWidth: 0.75, borderBottomColor: C.line, marginVertical: 12 },
  card: { borderWidth: 0.75, borderColor: C.line, borderRadius: 6, padding: 14, marginBottom: 10, backgroundColor: C.card },
  cut: { borderWidth: 0.9, borderStyle: "dashed", borderColor: "#c9bb98", borderRadius: 4, padding: 14, marginBottom: 10, backgroundColor: C.card },
  secret: { backgroundColor: C.greenDeeper, color: C.paper, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 6, borderLeftWidth: 3, borderLeftColor: C.red, marginVertical: 8 },

  header: { position: "absolute", top: 28, left: PAD_X, right: PAD_X, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 7, borderBottomWidth: 0.6, borderBottomColor: C.line },
  headerBrand: { fontFamily: "Sans", fontWeight: 700, fontSize: 7, letterSpacing: 1.8, color: C.green, textTransform: "uppercase" },
  headerDoc: { fontFamily: "Sans", fontSize: 7.5, color: C.muted, letterSpacing: 0.4 },
  footer: { position: "absolute", bottom: 28, left: PAD_X, right: PAD_X, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: C.muted },
});

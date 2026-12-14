import { Font, StyleSheet } from "@react-pdf/renderer";
import path from "path";

const dir = path.join(process.cwd(), "public", "fonts");
let registered = false;

export function registerFonts() {
  if (registered) return;
  Font.register({
    family: "Body",
    fonts: [
      { src: path.join(dir, "PT_Sans-Web-Regular.ttf") },
      { src: path.join(dir, "PT_Sans-Web-Bold.ttf"), fontWeight: 700 },
      { src: path.join(dir, "PT_Sans-Web-Italic.ttf"), fontStyle: "italic" },
    ],
  });
  Font.register({
    family: "Serif",
    fonts: [
      { src: path.join(dir, "PT_Serif-Web-Regular.ttf") },
      { src: path.join(dir, "PT_Serif-Web-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.register({ family: "Display", src: path.join(dir, "AbrilFatface-Regular.ttf") });
  Font.registerHyphenationCallback((w) => [w]);
  registered = true;
}

export const C = {
  ink: "#17201c",
  plum: "#183d31",
  gold: "#b58222",
  paper: "#faf6ee",
  muted: "#56615b",
  line: "#d7cdb9",
  red: "#9e2a2b",
};

export const s = StyleSheet.create({
  page: { padding: 40, fontFamily: "Body", fontSize: 11, color: C.ink, backgroundColor: C.paper, lineHeight: 1.45 },
  h1: { fontFamily: "Display", fontSize: 30, color: C.plum, marginBottom: 6, lineHeight: 1.25 },
  h2: { fontFamily: "Display", fontSize: 20, color: C.plum, marginTop: 14, marginBottom: 6, lineHeight: 1.25 },
  h3: { fontFamily: "Body", fontWeight: 700, fontSize: 12.5, color: C.plum, marginTop: 10, marginBottom: 3 },
  kicker: { fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: C.gold, marginBottom: 4 },
  p: { marginBottom: 6 },
  muted: { color: C.muted },
  italic: { fontStyle: "italic" },
  readAloud: {
    fontFamily: "Serif",
    fontSize: 12,
    backgroundColor: "#f0e8d7",
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
    padding: 10,
    marginVertical: 6,
  },
  bullet: { flexDirection: "row", marginBottom: 3 },
  bulletDot: { width: 12, color: C.gold },
  bulletText: { flex: 1 },
  rule: { borderBottomWidth: 1, borderBottomColor: C.line, marginVertical: 10 },
  footer: { position: "absolute", bottom: 20, left: 40, right: 40, fontSize: 8, color: C.muted, textAlign: "center" },
  card: { borderWidth: 1, borderColor: C.line, borderRadius: 4, padding: 12, marginBottom: 10, backgroundColor: "#fff" },
  secret: { backgroundColor: "#0f2921", color: "#faf6ee", padding: 10, borderRadius: 4, marginVertical: 6 },
});

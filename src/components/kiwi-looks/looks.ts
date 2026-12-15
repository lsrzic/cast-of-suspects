import {
  Bricolage_Grotesque,
  Cormorant_Garamond,
  DM_Sans,
  Inter,
  Playfair_Display,
  Young_Serif,
  DM_Serif_Display,
  Figtree,
  Fraunces,
  Karla,
  Lora,
  Newsreader,
  Nunito_Sans,
  Source_Serif_4,
  Work_Sans,
  Zilla_Slab,
} from "next/font/google";

const fraunces = Fraunces({ weight: ["600", "700"], subsets: ["latin"], display: "swap" });
const newsreader = Newsreader({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const figtree = Figtree({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const dmSerif = DM_Serif_Display({ weight: "400", subsets: ["latin"], display: "swap" });
const lora = Lora({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const nunito = Nunito_Sans({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const zilla = Zilla_Slab({ weight: ["600", "700"], subsets: ["latin"], display: "swap" });
const sourceSerif = Source_Serif_4({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const workSans = Work_Sans({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const cormorant = Cormorant_Garamond({ weight: ["600", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const bricolage = Bricolage_Grotesque({ weight: ["600", "700", "800"], subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const inter = Inter({ weight: ["400", "700"], subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ weight: ["700", "800"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });
const youngSerif = Young_Serif({ weight: "400", subsets: ["latin"], display: "swap" });
const karla = Karla({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], display: "swap" });

export interface Look {
  slug: string;
  name: string;
  summary: string;
  fontNames: string;
  swatches: string[];
  /** CSS custom properties applied to the whole page. Empty for the current live look. */
  vars: Record<string, string>;
  /** Background for the dark hero / kit bands (.velvet-surface). */
  velvet?: string;
  /** Extra CSS, e.g. display-font weight tweaks. */
  extra?: string;
}

function palette(p: {
  main: string;
  dark: string;
  deeper: string;
  gold: string;
  goldLight: string;
  red: string;
  paper: string;
  paperDeep: string;
  ink: string;
  muted: string;
  line: string;
}) {
  return {
    "--color-pounamu": p.main,
    "--color-pounamu-dark": p.dark,
    "--color-pounamu-deeper": p.deeper,
    "--color-plum": p.main,
    "--color-plum-dark": p.dark,
    "--color-plum-deeper": p.deeper,
    "--color-gold": p.gold,
    "--color-gold-light": p.goldLight,
    "--color-crimson": p.red,
    "--color-paper": p.paper,
    "--color-paper-deep": p.paperDeep,
    "--color-ink": p.ink,
    "--color-muted": p.muted,
    "--color-line": p.line,
  };
}

const POHUTUKAWA_PALETTE = palette({ main: "#1d4a35", dark: "#143826", deeper: "#0b2419", gold: "#c98f0a", goldLight: "#f3b61f", red: "#c8102e", paper: "#fbf7ee", paperDeep: "#f4ead2", ink: "#16221b", muted: "#52605a", line: "#e2d6b8" });
const POHUTUKAWA_VELVET =
  "radial-gradient(ellipse 70% 60% at 80% 30%, rgba(243,182,31,0.18), transparent 66%), radial-gradient(ellipse 55% 60% at 8% 92%, rgba(200,16,46,0.22), transparent 70%), linear-gradient(180deg, #17402d 0%, #0b2419 100%)";
const POHUTUKAWA_IMAGERY = [
  // Soft pōhutukawa branches drifting into the dark bands, behind the content
  ".velvet-surface{position:relative;overflow:hidden;isolation:isolate}.velvet-surface>div:not(.absolute){position:relative;z-index:2}",
  ".velvet-surface::after,.velvet-surface::before{content:'';position:absolute;pointer-events:none;z-index:1;background:url(/images/pohutukawa-branch.svg) no-repeat center/contain}",
  ".velvet-surface::after{width:min(760px,62vw);aspect-ratio:9/7;right:-90px;top:-70px;opacity:.3;transform:scaleY(-1) rotate(-8deg)}",
  ".velvet-surface::before{width:min(520px,48vw);aspect-ratio:9/7;left:-150px;bottom:-120px;opacity:.14;transform:scaleX(-1) rotate(12deg)}",
  // and a whisper of blossom behind the story gallery
  "#stories{position:relative}",
  "#stories::before{content:'';position:absolute;pointer-events:none;z-index:-1;width:520px;aspect-ratio:9/7;right:-60px;top:20px;opacity:.1;background:url(/images/pohutukawa-branch.svg) no-repeat center/contain}",
].join("");

export const LOOKS: Look[] = [
  {
    slug: "current",
    name: "Current site",
    summary: "The live design today: pounamu green, gold and Abril Fatface, for comparison.",
    fontNames: "Abril Fatface + PT Serif + PT Sans",
    swatches: ["#183d31", "#e5be67", "#9e2a2b", "#faf6ee"],
    vars: {},
  },
  {
    slug: "pohutukawa",
    name: "Pōhutukawa Summer",
    summary: "Kiwi Christmas: deep bush green, bright kōwhai yellow and pōhutukawa red, soft pōhutukawa branches in the banners and friendlier headings.",
    fontNames: "Fraunces + Newsreader + Figtree",
    swatches: ["#1d4a35", "#f3b61f", "#c8102e", "#fbf7ee"],
    vars: {
      ...POHUTUKAWA_PALETTE,
      "--font-display": fraunces.style.fontFamily,
      "--font-editorial": newsreader.style.fontFamily,
      "--font-body": figtree.style.fontFamily,
    },
    velvet: POHUTUKAWA_VELVET,
    extra: ".font-display{font-weight:700;letter-spacing:-0.02em}" + POHUTUKAWA_IMAGERY,
  },
  {
    slug: "tasman",
    name: "Tasman Coast",
    summary: "The bach at the beach: deep sea teal, warm sand and coral, with a pāua-blue glow.",
    fontNames: "DM Serif Display + Lora + Nunito Sans",
    swatches: ["#0f4a56", "#e9c27a", "#e0603f", "#f7f1e3"],
    vars: {
      ...palette({ main: "#0f4a56", dark: "#0b3843", deeper: "#06232b", gold: "#b9862f", goldLight: "#e9c27a", red: "#d4512f", paper: "#f7f1e3", paperDeep: "#efe3c8", ink: "#13232a", muted: "#506169", line: "#e0d3b4" }),
      "--font-display": dmSerif.style.fontFamily,
      "--font-editorial": lora.style.fontFamily,
      "--font-body": nunito.style.fontFamily,
    },
    velvet:
      "radial-gradient(ellipse 70% 60% at 80% 30%, rgba(233,194,122,0.17), transparent 66%), radial-gradient(ellipse 60% 70% at 10% 90%, rgba(64,160,170,0.35), transparent 70%), radial-gradient(ellipse 40% 40% at 45% 10%, rgba(110,90,180,0.18), transparent 70%), linear-gradient(180deg, #0f4552 0%, #06232b 100%)",
  },
  {
    slug: "harakeke",
    name: "Harakeke & Kawakawa",
    summary: "Native bush and flax: kawakawa green, harakeke gold and kōkōwai red-ochre, with sturdy slab headings like old NZ signage.",
    fontNames: "Zilla Slab + Source Serif + Work Sans",
    swatches: ["#3d5a2a", "#d9b44a", "#a0412d", "#f6f1e4"],
    vars: {
      ...palette({ main: "#3d5a2a", dark: "#2c431d", deeper: "#1b2a11", gold: "#a8831c", goldLight: "#d9b44a", red: "#a0412d", paper: "#f6f1e4", paperDeep: "#ece2c8", ink: "#1d2117", muted: "#5a5f4e", line: "#dcd0b0" }),
      "--font-display": zilla.style.fontFamily,
      "--font-editorial": sourceSerif.style.fontFamily,
      "--font-body": workSans.style.fontFamily,
    },
    velvet:
      "radial-gradient(ellipse 70% 60% at 80% 30%, rgba(217,180,74,0.18), transparent 66%), radial-gradient(ellipse 60% 70% at 10% 90%, rgba(160,65,45,0.25), transparent 70%), linear-gradient(180deg, #34501f 0%, #1b2a11 100%)",
    extra: ".font-display{font-weight:700;letter-spacing:-0.01em}",
  },
  {
    slug: "matariki",
    name: "Matariki Night",
    summary: "A starry winter's night under Matariki: midnight navy, star gold and pōhutukawa red, with elegant serif headings.",
    fontNames: "Cormorant Garamond + Lora + Karla",
    swatches: ["#1c2b4d", "#ecc76c", "#c0392b", "#f8f5ee"],
    vars: {
      ...palette({ main: "#1c2b4d", dark: "#131f3a", deeper: "#0a1226", gold: "#b88a2a", goldLight: "#ecc76c", red: "#c0392b", paper: "#f8f5ee", paperDeep: "#eee7d8", ink: "#161b2a", muted: "#555c6e", line: "#ddd4c2" }),
      "--font-display": cormorant.style.fontFamily,
      "--font-editorial": lora.style.fontFamily,
      "--font-body": karla.style.fontFamily,
    },
    velvet:
      "radial-gradient(2px 2px at 12% 18%, #ffffff99, transparent), radial-gradient(1.5px 1.5px at 28% 62%, #ffffff88, transparent), radial-gradient(1.5px 1.5px at 40% 30%, #ffffff77, transparent), radial-gradient(1.5px 1.5px at 88% 70%, #ffffff77, transparent), radial-gradient(1.5px 1.5px at 44% 84%, #ffffff77, transparent), radial-gradient(1.5px 1.5px at 55% 55%, #ffffff66, transparent), radial-gradient(2px 2px at 94% 30%, #ffffff88, transparent), radial-gradient(3px 3px at 63% 12%, #ffe9a8, transparent), radial-gradient(2.5px 2.5px at 67% 9%, #ffe9a8, transparent), radial-gradient(3.5px 3.5px at 70% 14%, #fff3c8, transparent), radial-gradient(2.5px 2.5px at 66% 17%, #ffe9a8, transparent), radial-gradient(2.5px 2.5px at 72% 8%, #ffe9a8, transparent), radial-gradient(2.5px 2.5px at 74% 13%, #ffe9a8, transparent), radial-gradient(2px 2px at 69% 20%, #ffe9a8dd, transparent), radial-gradient(2px 2px at 61% 7%, #ffe9a8bb, transparent), radial-gradient(2px 2px at 76% 18%, #ffe9a8bb, transparent), radial-gradient(ellipse 70% 60% at 78% 30%, rgba(236,199,108,0.14), transparent 66%), linear-gradient(180deg, #17254a 0%, #0a1226 100%)",
    extra: ".font-display{font-weight:700;letter-spacing:-0.005em}",
  },
];

/** Font pairings tried on the Pōhutukawa Summer colours and imagery. */
function fontPair(slug: string, name: string, summary: string, fontNames: string, fonts: { display?: string; editorial?: string; body?: string }, displayCss = ""): Look {
  const vars: Record<string, string> = { ...POHUTUKAWA_PALETTE };
  if (fonts.display) vars["--font-display"] = fonts.display;
  if (fonts.editorial) vars["--font-editorial"] = fonts.editorial;
  if (fonts.body) vars["--font-body"] = fonts.body;
  return { slug, name, summary, fontNames, swatches: ["#1d4a35", "#f3b61f", "#c8102e"], vars, velvet: POHUTUKAWA_VELVET, extra: (displayCss ? `.font-display{${displayCss}}` : "") + POHUTUKAWA_IMAGERY };
}

export const FONT_PAIRS: Look[] = [
  fontPair("classic", "Classic", "Your current site's fonts, unchanged: bold Abril Fatface headings with PT Serif and PT Sans.", "Abril Fatface + PT Serif + PT Sans", {}),
  fontPair("soft-serif", "Soft serif", "Rounder, warmer serif headings (the version you just saw).", "Fraunces + Newsreader + Figtree", { display: fraunces.style.fontFamily, editorial: newsreader.style.fontFamily, body: figtree.style.fontFamily }, "font-weight:700;letter-spacing:-0.02em"),
  fontPair("elegant", "Elegant", "High-contrast, classic dinner-party serif with a clean modern body font.", "Playfair Display + Lora + Inter", { display: playfair.style.fontFamily, editorial: lora.style.fontFamily, body: inter.style.fontFamily }, "font-weight:700;letter-spacing:-0.01em"),
  fontPair("storybook", "Storybook", "Chunky, friendly storybook serif. Feels homely and a bit retro.", "Young Serif + Lora + Nunito Sans", { display: youngSerif.style.fontFamily, editorial: lora.style.fontFamily, body: nunito.style.fontFamily }, "letter-spacing:-0.015em"),
  fontPair("magazine", "Magazine", "Sleek magazine-style serif headings with a crisp geometric body.", "DM Serif Display + DM Sans", { display: dmSerif.style.fontFamily, editorial: dmSans.style.fontFamily, body: dmSans.style.fontFamily }),
  fontPair("modern", "Modern", "No serifs at all: bold, contemporary and playful headings.", "Bricolage Grotesque + DM Sans", { display: bricolage.style.fontFamily, editorial: dmSans.style.fontFamily, body: dmSans.style.fontFamily }, "font-weight:800;letter-spacing:-0.035em"),
];

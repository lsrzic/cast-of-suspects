import {
  Anton,
  Archivo_Black,
  IBM_Plex_Mono,
  Inter,
  Instrument_Serif,
  Libre_Franklin,
  Playfair_Display,
  Shrikhand,
  Source_Serif_4,
  Space_Grotesk,
  Special_Elite,
  UnifrakturCook,
  Work_Sans,
} from "next/font/google";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const specialElite = Special_Elite({ weight: "400", subsets: ["latin"], variable: "--font-special-elite", display: "swap" });
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono", display: "swap" });
const fraktur = UnifrakturCook({ weight: "700", subsets: ["latin"], variable: "--font-fraktur", display: "swap" });
const playfair = Playfair_Display({ weight: ["400", "700", "900"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const sourceSerif = Source_Serif_4({ style: ["normal", "italic"], subsets: ["latin"], variable: "--font-source-serif", display: "swap" });
const franklin = Libre_Franklin({ subsets: ["latin"], variable: "--font-franklin", display: "swap" });
const archivoBlack = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo-black", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const instrumentSerif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument-serif", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const shrikhand = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-shrikhand", display: "swap" });
const workSans = Work_Sans({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-work-sans", display: "swap" });

export const OPTION_FONTS: Record<string, string> = {
  "1": `${anton.variable} ${specialElite.variable} ${plexMono.variable}`,
  "2": `${fraktur.variable} ${playfair.variable} ${sourceSerif.variable} ${franklin.variable}`,
  "3": `${archivoBlack.variable} ${spaceGrotesk.variable}`,
  "4": `${instrumentSerif.variable} ${inter.variable}`,
  "5": `${shrikhand.variable} ${workSans.variable}`,
};

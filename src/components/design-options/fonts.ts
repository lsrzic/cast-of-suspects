import {
  Archivo_Black,
  Courier_Prime,
  Inter,
  Instrument_Serif,
  Libre_Franklin,
  Oswald,
  Playfair_Display,
  Shrikhand,
  Space_Grotesk,
  Special_Elite,
  Work_Sans,
} from "next/font/google";

const specialElite = Special_Elite({ weight: "400", subsets: ["latin"], variable: "--font-special-elite", display: "swap" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald", display: "swap" });
const courierPrime = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-courier-prime", display: "swap" });
const playfair = Playfair_Display({ weight: ["400", "700", "900"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const franklin = Libre_Franklin({ subsets: ["latin"], variable: "--font-franklin", display: "swap" });
const archivoBlack = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo-black", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const instrumentSerif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument-serif", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const shrikhand = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-shrikhand", display: "swap" });
const workSans = Work_Sans({ subsets: ["latin"], variable: "--font-work-sans", display: "swap" });

export const OPTION_FONTS: Record<string, string> = {
  "1": `${specialElite.variable} ${oswald.variable} ${courierPrime.variable}`,
  "2": `${playfair.variable} ${franklin.variable}`,
  "3": `${archivoBlack.variable} ${spaceGrotesk.variable}`,
  "4": `${instrumentSerif.variable} ${inter.variable}`,
  "5": `${shrikhand.variable} ${workSans.variable}`,
};

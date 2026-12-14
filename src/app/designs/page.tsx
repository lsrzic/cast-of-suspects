import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans, Newsreader, DM_Sans, Bricolage_Grotesque, Caveat } from "next/font/google";
import { ENGINES } from "@/lib/engines";
import { getStoryArt } from "@/lib/story-art";
import DesignShowcase from "@/components/DesignShowcase";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-newsreader", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });

export const metadata: Metadata = {
  title: "Kiwi Design Concepts",
  robots: { index: false, follow: false },
};

export default function DesignsPage() {
  const stories = ENGINES.map((e) => {
    const art = getStoryArt(e.id);
    return {
      id: e.id,
      title: e.title,
      tagline: e.tagline,
      eyebrow: art.eyebrow,
      dressHint: art.dressHint,
      image: art.image,
      alt: art.alt,
      min: e.players.min,
      max: e.players.max,
      age: e.age_rating,
    };
  });

  return (
    <div
      className={`${fraunces.variable} ${jakarta.variable} ${newsreader.variable} ${dmSans.variable} ${bricolage.variable} ${caveat.variable}`}
    >
      <DesignShowcase stories={stories} />
    </div>
  );
}

import { canonicalStoryId } from "./engines";

export interface StoryArt {
  image: string;
  alt: string;
  eyebrow: string;
  occasion: string;
  dressHint: string;
}

export const STORY_ART: Record<string, StoryArt> = {
  "a-very-kiwi-christmas-murder": {
    image: "/images/stories/a-very-kiwi-christmas-murder.jpg",
    alt: "Illustrated New Zealand backyard at summer dusk with a fairy-lit pōhutukawa tree, wooden cricket wickets, a pavlova on the table, and a ladder leaning against a garage roof with a Santa sleigh",
    eyebrow: "Christmas Day · Backyard",
    occasion: "Sunny family whodunnit",
    dressHint: "Santa hats, jandals & loud Christmas shirts",
  },
  "death-at-pukeko-bay": {
    image: "/images/stories/death-at-pukeko-bay.jpg",
    alt: "Illustrated weathered New Zealand coastal bach on a stormy twilight bay framed by red pōhutukawa trees, rain sweeping across a jetty and lantern-lit boatshed with a pūkeko watching",
    eyebrow: "Stormy Weekend · Coastal Bach",
    occasion: "Classic cut-off-by-storm mystery",
    dressHint: "Jandals, bucket hats & storm jackets",
  },
  "till-death-at-the-vineyard": {
    image: "/images/stories/till-death-at-the-vineyard.jpg",
    alt: "Illustrated boutique New Zealand vineyard at twilight viewed through a stone barrel-room archway, showing oak barrels, a crystal wine decanter by candlelight, and a festoon-lit marquee",
    eyebrow: "Vintage Release · Vineyard",
    occasion: "Glamorous dinner-party mystery",
    dressHint: "Linen, sundresses & statement hats",
  },
  "snowed-in-at-the-lodge": {
    image: "/images/stories/snowed-in-at-the-lodge.jpg",
    alt: "Illustrated timber-and-stone New Zealand mountain ski lodge glowing warmly beneath snowy peaks, with footprints in deep snow leading to a steamy cedar sauna hut",
    eyebrow: "Winter Blizzard · Ski Lodge",
    occasion: "Cosy fireside whodunnit",
    dressHint: "Puffer jackets, beanies & fair-isle knits",
  },
};

export function getStoryArt(id: string): StoryArt {
  return (
    STORY_ART[canonicalStoryId(id)] ?? {
      image: "/images/stories/death-at-pukeko-bay.jpg",
      alt: "Illustrated New Zealand murder mystery scene",
      eyebrow: "Original mystery",
      occasion: "Personalised whodunnit",
      dressHint: "Dress to match the scene",
    }
  );
}

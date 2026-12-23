import type { Engine } from "./types";
import type { StoryArt } from "./story-art";
import { ENGINES } from "./engines";
import { getStoryArt } from "./story-art";
import { PRICING, SITE, siteUrl } from "./site";

/** NZ$ cents to a schema.org price, e.g. 999 → "9.99". */
const price = (cents: number) => (cents / 100).toFixed(2);

export function homeGraphJsonLd(
  steps: { n: string; title: string; text: string }[],
  faq: { q: string; a: string }[],
) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${base}/#organization`,
        name: SITE.brand,
        url: base,
        email: SITE.email,
        description:
          "Personalised murder mystery dinner party kits written around your real guests — their names, photos, jobs, hobbies and in-jokes. Made in Aotearoa New Zealand.",
        areaServed: {
          "@type": "Country",
          name: "New Zealand",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: base,
        name: SITE.brand,
        inLanguage: "en-NZ",
        publisher: { "@id": `${base}/#organization` },
      },
      {
        "@type": "ItemList",
        "@id": `${base}/#stories`,
        name: "Personalised New Zealand Murder Mystery Party Games",
        itemListElement: ENGINES.map((e, i) => {
          const art = getStoryArt(e.id);
          return {
            "@type": "ListItem",
            position: i + 1,
            url: `${base}/stories/${e.id}`,
            item: {
              "@type": "Product",
              name: e.title,
              description: `${e.tagline} ${e.blurb}`,
              image: `${base}${art.image}`,
              brand: { "@id": `${base}/#organization` },
              category: "Murder Mystery Party Game",
              offers: {
                "@type": "AggregateOffer",
                priceCurrency: "NZD",
                lowPrice: price(PRICING.singleCents),
                highPrice: price(PRICING.singleCents),
                offerCount: 1,
                availability: "https://schema.org/InStock",
                url: `${base}/stories/${e.id}`,
              },
            },
          };
        }),
      },
      {
        "@type": "HowTo",
        name: "How to host a personalised Whodunnit? murder mystery dinner party",
        description: "Pick a Kiwi murder mystery story, enter details about your 6 to 20 guests, and print your custom PDF kit in minutes.",
        totalTime: "PT15M",
        step: steps.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.title,
          text: s.text,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };
}

export function storyGraphJsonLd(engine: Engine, art: StoryArt) {
  const base = siteUrl();
  const storyUrl = `${base}/stories/${engine.id}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: base },
          { "@type": "ListItem", position: 2, name: "Stories", item: `${base}/#stories` },
          { "@type": "ListItem", position: 3, name: engine.title, item: storyUrl },
        ],
      },
      {
        "@type": "Product",
        "@id": `${storyUrl}#product`,
        name: engine.title,
        description: `${engine.tagline} ${engine.blurb}`,
        image: [`${base}${art.image}`],
        url: storyUrl,
        sku: engine.id,
        category: "Printable Murder Mystery Party Kit",
        brand: {
          "@type": "Brand",
          name: SITE.brand,
        },
        audience: {
          "@type": "PeopleAudience",
          suggestedMinAge: 16,
        },
        additionalProperty: [
          { "@type": "PropertyValue", name: "Players", value: `${engine.players.min} to ${engine.players.max} guests` },
          {
            "@type": "PropertyValue",
            name: "Duration",
            value: `${engine.duration_minutes[0] / 60} to ${engine.duration_minutes[1] / 60} hours`,
          },
          { "@type": "PropertyValue", name: "Delivery format", value: "Instant printable PDF kit by email" },
          { "@type": "PropertyValue", name: "Suggested dress code", value: engine.default_dress_code },
        ],
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "NZD",
          lowPrice: price(PRICING.singleCents),
          highPrice: price(PRICING.bundleCents),
          offerCount: 2,
          availability: "https://schema.org/InStock",
          url: `${storyUrl}/create`,
          offers: [
            {
              "@type": "Offer",
              name: "One personalised kit (6 to 20 guests)",
              price: price(PRICING.singleCents),
              priceCurrency: "NZD",
              availability: "https://schema.org/InStock",
              url: `${storyUrl}/create`,
            },
            {
              "@type": "Offer",
              name: `All ${PRICING.storyCount} stories, personalised for the same guests`,
              price: price(PRICING.bundleCents),
              priceCurrency: "NZD",
              availability: "https://schema.org/InStock",
              url: `${storyUrl}/create`,
            },
          ],
        },
      },
    ],
  };
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseFile from "@/components/design-options/CaseFile";
import FrontPage from "@/components/design-options/FrontPage";
import PartyPop from "@/components/design-options/PartyPop";
import QuietLuxe from "@/components/design-options/QuietLuxe";
import RetroPaperback from "@/components/design-options/RetroPaperback";
import OptionBar from "@/components/design-options/OptionBar";
import { OPTIONS } from "@/components/design-options/content";
import { OPTION_FONTS } from "@/components/design-options/fonts";
import { FxRoot } from "@/components/design-options/fx";
import "@/components/design-options/options.css";

const DESIGNS: Record<string, () => React.ReactNode> = {
  "1": CaseFile,
  "2": FrontPage,
  "3": PartyPop,
  "4": QuietLuxe,
  "5": RetroPaperback,
};

export function generateStaticParams() {
  return OPTIONS.map((o) => ({ option: o.slug }));
}

export async function generateMetadata({ params }: PageProps<"/design-options/[option]">): Promise<Metadata> {
  const { option } = await params;
  const meta = OPTIONS.find((o) => o.slug === option);
  return {
    title: meta ? `Design option ${meta.slug}: ${meta.name}` : "Design option",
    robots: { index: false, follow: false },
  };
}

export default async function DesignOptionPage({ params }: PageProps<"/design-options/[option]">) {
  const { option } = await params;
  const Design = DESIGNS[option];
  if (!Design) notFound();
  return (
    <div className={`design-option ${OPTION_FONTS[option]}`}>
      <Design />
      <FxRoot />
      <OptionBar current={option} />
    </div>
  );
}

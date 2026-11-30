import type { Metadata } from "next";
import { COPY } from "../copy";
import { Landing } from "../Landing";

const c = COPY.en;

/** English version of /koshka — see ../page.tsx for the indexing note. */
export const metadata: Metadata = {
  title: c.metaTitle,
  description: c.metaDescription,
  alternates: {
    canonical: "https://nurilang.app/koshka/en",
    languages: { ru: "https://nurilang.app/koshka", en: "https://nurilang.app/koshka/en" },
  },
  openGraph: {
    type: "website",
    url: "https://nurilang.app/koshka/en",
    siteName: "Nurilang",
    title: `Nuri: ${c.metaTitle}`,
    description: c.metaDescription,
    locale: "en_US",
  },
  robots: { index: false, follow: false },
};

export default function KoshkaEnglishPage() {
  return <Landing hl="en" />;
}

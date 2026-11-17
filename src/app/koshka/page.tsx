import type { Metadata } from "next";
import { COPY } from "./copy";
import { Landing } from "./Landing";

const c = COPY.ru;

/**
 * Not indexed for now: this is the page the Koshka & Myshka links open, and
 * nothing has been announced yet. Remove `robots` to let search engines in.
 */
export const metadata: Metadata = {
  title: c.metaTitle,
  description: c.metaDescription,
  alternates: {
    canonical: "https://nurilang.app/koshka",
    languages: { ru: "https://nurilang.app/koshka", en: "https://nurilang.app/koshka/en" },
  },
  openGraph: {
    type: "website",
    url: "https://nurilang.app/koshka",
    siteName: "Nurilang",
    title: `Nuri: ${c.metaTitle.toLowerCase()}`,
    description: c.metaDescription,
    locale: "ru_RU",
  },
  robots: { index: false, follow: false },
};

export default function KoshkaPage() {
  return <Landing hl="ru" />;
}

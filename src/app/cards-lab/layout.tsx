import type { Metadata } from "next";

/** A workbench for the owner, not a page for learners: never indexed. */
export const metadata: Metadata = {
  title: "Cards lab",
  robots: { index: false, follow: false },
};

export default function CardsLabLayout({ children }: { children: React.ReactNode }) {
  return children;
}

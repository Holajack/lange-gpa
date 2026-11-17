"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { sendGAEvent } from "@next/third-parties/google";
import { ArrowRight, Ear, ImageIcon, Smartphone } from "lucide-react";
import { Logo } from "@/components/Logo";
import { CONTACT_EMAIL } from "@/app/legal/facts";
import { captureSource, type SourceId } from "@/lib/source";
import { COPY, type Hl } from "./copy";
import { Taste } from "./Taste";
import { ThemeSwitch } from "./ThemeSwitch";

/**
 * /koshka (Russian) and /koshka/en (English): one page, one action — start a
 * first lesson. Everything on it is there to make that tap an informed one:
 * a ten-second try of the method, an honest timeline, the price (none), and
 * the fact that an account comes first.
 *
 * Links from the videos carry `?src=tiktok|youtube|instagram|telegram`. The
 * tag is stored on arrival (src/lib/source.ts) and also rides along in the
 * lesson link, so it reaches sign-up even where storage is blocked.
 */

const GA_ON = Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
const FACT_ICONS = [ImageIcon, Ear, Smartphone];

function report(event: string, data: Record<string, string>) {
  try {
    track(event, data);
    if (GA_ON) sendGAEvent("event", event, data);
  } catch {
    // analytics must never break the page
  }
}

export function Landing({ hl }: { hl: Hl }) {
  const c = COPY[hl];
  const [src, setSrc] = useState<SourceId | null>(null);
  const [inApp, setInApp] = useState(false);

  useEffect(() => {
    const tag = captureSource(window.location.search, "koshka");
    setSrc(tag?.src ?? null);
    // Google refuses sign-in inside apps' built-in browsers; say so up front
    setInApp(/TikTok|musical_ly|Bytedance|Instagram|FBAN|FBAV/i.test(navigator.userAgent));
    report("koshka_view", { hl, src: tag?.src ?? "none" });
  }, [hl]);

  const tagged = (href: string) => (src ? `${href}${href.includes("?") ? "&" : "?"}src=${src}` : href);
  const start = tagged(`/onboarding?lang=${c.learn}&ui=${hl}`);
  const startClick = (where: string) => () => report("koshka_start", { hl, src: src ?? "none", where });

  const Go = ({ where }: { where: string }) => (
    <div className="kl-go-row">
      <Link href={start} prefetch={false} className="kl-go" onClick={startClick(where)}>
        {c.go}
        <ArrowRight size={20} strokeWidth={2.6} aria-hidden />
      </Link>
      <p className="kl-note">
        {c.goNote}
        {inApp && <span className="kl-note-extra">{c.inAppNote}</span>}
      </p>
    </div>
  );

  return (
    <div lang={hl}>
      <header className="kl-wrap kl-top">
        <Logo size="md" href={c.path} />
        <div className="kl-tools">
          <Link href={tagged(c.otherPath)} className="kl-chip" aria-label={c.otherAria} hrefLang={hl === "ru" ? "en" : "ru"}>
            {c.otherLabel}
          </Link>
          <ThemeSwitch label={c.themeAria} />
        </div>
      </header>

      <main>
        <section className="kl-wrap kl-hero">
          <div>
            <p className="kl-eyebrow kl-rise" style={{ "--i": 0 } as React.CSSProperties}>
              <i aria-hidden />
              {c.eyebrow}
            </p>
            <h1 className="kl-display kl-h1 kl-rise" style={{ "--i": 1 } as React.CSSProperties}>
              {c.h1a} <em>{c.h1b}</em>
            </h1>
            <p className="kl-lead kl-rise" style={{ "--i": 2 } as React.CSSProperties}>
              {c.lead}
            </p>
            <div className="kl-rise" style={{ "--i": 4, marginTop: "1.6rem" } as React.CSSProperties}>
              <Go where="hero" />
            </div>
          </div>
          <div className="kl-rise" style={{ "--i": 3 } as React.CSSProperties}>
            <Taste copy={c} onDone={() => report("koshka_taste_done", { hl, src: src ?? "none" })} />
          </div>
        </section>

        <div className="kl-wrap kl-two">
          <section className="kl-section" aria-labelledby="kl-expect">
            <h2 id="kl-expect" className="kl-display kl-h2">
              {c.expectTitle}
            </h2>
            <div className="kl-steps">
              {c.steps.map((step) => (
                <div key={step.when} className="kl-step">
                  <h3>{step.when}</h3>
                  <p>{step.what}</p>
                </div>
              ))}
            </div>
            <p className="kl-plain">
              <strong>{c.plain}</strong>
            </p>
          </section>

          <div>
            <section className="kl-section" aria-labelledby="kl-how">
              <h2 id="kl-how" className="kl-display kl-h2">
                {c.howTitle}
              </h2>
              <div className="kl-facts">
                {c.facts.map((fact, i) => {
                  const Icon = FACT_ICONS[i] ?? ImageIcon;
                  return (
                    <div key={fact.title} className="kl-panel">
                      <h3>
                        <Icon size={18} strokeWidth={2.4} aria-hidden />
                        {fact.title}
                      </h3>
                      <p>{fact.body}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="kl-section" aria-labelledby="kl-price">
              <h2 id="kl-price" className="kl-display kl-h2">
                {c.priceTitle}
              </h2>
              <p className="kl-price">
                <strong>{c.priceLead}</strong> {c.priceBody}
              </p>
            </section>
          </div>
        </div>

        <section className="kl-wrap kl-section kl-last" aria-labelledby="kl-last">
          <h2 id="kl-last" className="kl-display kl-h2" style={{ marginBottom: "1.4rem" }}>
            {c.lastTitle}
          </h2>
          <Go where="end" />
          <Link href={tagged(`/onboarding?ui=${hl}`)} prefetch={false} className="kl-other">
            {c.otherLang}
          </Link>
        </section>
      </main>

      <footer className="kl-wrap">
        <div className="kl-foot">
          <p>{c.age}</p>
          <p>
            {c.contact} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <div className="kl-foot-links">
            <Link href="/legal/privacy" prefetch={false}>
              {c.privacy}
            </Link>
            <Link href="/legal/terms" prefetch={false}>
              {c.terms}
            </Link>
            {c.legalNote && <span>{c.legalNote}</span>}
          </div>
        </div>
      </footer>
    </div>
  );
}

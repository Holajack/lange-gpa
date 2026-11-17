"use client";

import { useEffect, useState } from "react";
import { LANGUAGES } from "./languages";

/**
 * The language of the sign-up and sign-in pages.
 *
 * Those pages come BEFORE an account exists, so there is no profile to ask.
 * The answer is, in order:
 *   1. `?ui=` — set by a landing page written in that language (/koshka sends
 *      `ui=ru`). On the sign-up page it arrives inside `redirect_url`.
 *   2. the same hint remembered for this tab, so it survives the hop between
 *      "sign up" and "sign in"
 *   3. the browser: the first language the app supports (the rule the rest
 *      of the signed-out interface uses — store.tsx `guestLang`)
 *
 * Only languages listed here have the form wired (Providers.tsx loads the
 * matching Clerk strings; AuthHeading.tsx has the words above the form).
 * Everything else gets English.
 */
export const AUTH_LANGS = ["en", "ru"] as const;
export type AuthLang = (typeof AUTH_LANGS)[number];

const HINT_KEY = "nuri.auth.ui";

function asAuthLang(value: string | null | undefined): AuthLang | null {
  const v = (value ?? "").slice(0, 2).toLowerCase();
  return (AUTH_LANGS as readonly string[]).includes(v) ? (v as AuthLang) : null;
}

function hintFromSearch(search: string): AuthLang | null {
  const params = new URLSearchParams(search);
  const direct = asAuthLang(params.get("ui"));
  if (direct) return direct;
  const back = params.get("redirect_url");
  const query = back && back.includes("?") ? back.slice(back.indexOf("?")) : "";
  return query ? asAuthLang(new URLSearchParams(query).get("ui")) : null;
}

export function pickAuthLang(): AuthLang {
  if (typeof window === "undefined") return "en";

  const hint = hintFromSearch(window.location.search);
  if (hint) {
    try {
      window.sessionStorage.setItem(HINT_KEY, hint);
    } catch {
      // blocked storage: the hint still applies to this page
    }
    return hint;
  }
  try {
    const kept = asAuthLang(window.sessionStorage.getItem(HINT_KEY));
    if (kept) return kept;
  } catch {
    // fall through to the browser
  }

  const supported = new Set<string>(LANGUAGES.map((l) => l.code));
  const first = (navigator.languages ?? [navigator.language])
    .map((tag) => tag.slice(0, 2).toLowerCase())
    .find((code) => supported.has(code));
  return asAuthLang(first) ?? "en";
}

/** "en" on the server and on first paint, then the visitor's language. */
export function useAuthLang(): AuthLang {
  const [lang, setLang] = useState<AuthLang>("en");
  useEffect(() => setLang(pickAuthLang()), []);
  return lang;
}

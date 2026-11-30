"use client";

import { useAuthLang, type AuthLang } from "@/lib/authLang";

/**
 * The words above the sign-up and sign-in forms, in the visitor's language
 * (see src/lib/authLang.ts for how that is decided and which are wired).
 */
const WORDS: Record<AuthLang, Record<"sign-up" | "sign-in", { title: string; body: string }>> = {
  en: {
    "sign-up": {
      title: "Start growing into a language",
      body: "Create your Nurilang account, then choose the language you want to grow — and tell us which one you already speak.",
    },
    "sign-in": {
      title: "Welcome back to Nurilang",
      body: "Pick up where your language-growing journey left off.",
    },
  },
  ru: {
    "sign-up": {
      title: "Начни расти в новом языке",
      body: "Создай аккаунт Nurilang, потом выбери язык, который хочешь освоить, и скажи, на каком уже говоришь.",
    },
    "sign-in": {
      title: "С возвращением в Nurilang",
      body: "Продолжай с того же места.",
    },
  },
};

export function AuthHeading({ mode }: { mode: "sign-up" | "sign-in" }) {
  const lang = useAuthLang();
  const words = WORDS[lang][mode];
  return (
    <div lang={lang}>
      {/* the display face has no Cyrillic; Onest (the body face) does */}
      <h1
        className="headline mt-5 text-3xl"
        style={lang === "ru" ? { fontFamily: "var(--font-onest), sans-serif" } : undefined}
      >
        {words.title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{words.body}</p>
    </div>
  );
}

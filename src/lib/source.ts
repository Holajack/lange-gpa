/**
 * Where a new person came from.
 *
 * A link on TikTok, YouTube, Instagram or Telegram carries `?src=<platform>`.
 * The landing page stores it in this browser; it is then written to the
 * account in two places so sign-ups can be compared by platform:
 *   1. Clerk — `unsafeMetadata.source` on the user, set by the sign-up form
 *   2. Convex — `source` inside the profile's `data` blob, set when
 *      onboarding finishes
 *
 * Only the platform name from the fixed list below is ever kept. Anything
 * else in the link is ignored, so the tag can never carry personal data.
 */

export const SOURCES = ["tiktok", "youtube", "instagram", "telegram"] as const;
export type SourceId = (typeof SOURCES)[number];

export interface SignupSource {
  /** the platform named in the link */
  src: SourceId;
  /** the page the link opened, e.g. "koshka" */
  landing: string;
  /** ISO timestamp of the visit */
  at: string;
}

/** Under `lange.` so "Delete account" removes it with the rest of the cache. */
const KEY = "lange.source.v1";
/** A tag older than this no longer explains a sign-up. */
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function parseSource(value: string | null | undefined): SourceId | null {
  const v = (value ?? "").trim().toLowerCase();
  return (SOURCES as readonly string[]).includes(v) ? (v as SourceId) : null;
}

/**
 * `?src=` first, then the standard `?utm_source=`. The sign-up page receives
 * the link it will return to as `?redirect_url=/onboarding?...&src=tiktok`,
 * so the tag is also looked for inside that.
 */
export function sourceFromSearch(search: string): SourceId | null {
  const params = new URLSearchParams(search);
  const direct = parseSource(params.get("src")) ?? parseSource(params.get("utm_source"));
  if (direct) return direct;
  const back = params.get("redirect_url");
  const query = back && back.includes("?") ? back.slice(back.indexOf("?")) : "";
  if (!query) return null;
  const inner = new URLSearchParams(query);
  return parseSource(inner.get("src")) ?? parseSource(inner.get("utm_source"));
}

/** The stored tag, or null when there is none, it is too old, or storage is blocked. */
export function readSource(): SignupSource | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SignupSource>;
    const src = parseSource(parsed.src);
    const at = typeof parsed.at === "string" ? parsed.at : "";
    const age = Date.now() - Date.parse(at);
    if (!src || !Number.isFinite(age) || age > MAX_AGE_MS) return null;
    return { src, landing: String(parsed.landing ?? "").slice(0, 40), at };
  } catch {
    return null;
  }
}

/**
 * Remember the platform named in this page's link. A link without a valid
 * tag leaves an earlier one in place. Returns whatever is stored afterwards.
 */
export function captureSource(search: string, landing: string): SignupSource | null {
  const src = sourceFromSearch(search);
  if (!src) return readSource();
  const tag: SignupSource = { src, landing, at: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(tag));
  } catch {
    // private mode or blocked storage: the tag still travels in the link
  }
  return tag;
}

/**
 * The tag for the page being opened: the link's own `?src=` wins (it survives
 * blocked storage), then the stored one.
 */
export function currentSource(search: string, landing = "direct"): SignupSource | null {
  const src = sourceFromSearch(search);
  const stored = readSource();
  if (!src) return stored;
  return stored && stored.src === src ? stored : { src, landing, at: new Date().toISOString() };
}

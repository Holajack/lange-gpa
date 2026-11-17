/**
 * Shared by the server layout (which applies a saved theme before first
 * paint) and the client Sun/Moon switch. Kept out of the "use client" file so
 * the layout gets the real strings.
 */

/** Saved choice; absent means "follow the system setting". */
export const THEME_KEY = "nuri.theme.v1";
/** The element koshka.css reads `data-theme` from. */
export const THEME_ROOT_ID = "kl-root";

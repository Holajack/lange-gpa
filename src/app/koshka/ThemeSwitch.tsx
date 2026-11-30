"use client";

import { Moon, Sun } from "lucide-react";
import { THEME_KEY, THEME_ROOT_ID } from "./theme";

/**
 * Sun/Moon switch. The page follows the system setting until this is tapped;
 * a tap flips to the other theme and remembers it in this browser. Both icons
 * are rendered and koshka.css shows the one for the theme a tap leads to, so
 * the button is right before any script runs.
 */
export function ThemeSwitch({ label }: { label: string }) {
  const flip = () => {
    const root = document.getElementById(THEME_ROOT_ID);
    if (!root) return;
    const chosen = root.getAttribute("data-theme");
    const now =
      chosen === "light" || chosen === "dark"
        ? chosen
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    const next = now === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // blocked storage: the choice lasts for this visit only
    }
  };

  return (
    <button type="button" className="kl-chip kl-chip--icon" onClick={flip} aria-label={label} title={label}>
      <Sun className="kl-sun" size={18} strokeWidth={2.2} aria-hidden />
      <Moon className="kl-moon" size={18} strokeWidth={2.2} aria-hidden />
    </button>
  );
}

import { Unbounded } from "next/font/google";
import { THEME_KEY, THEME_ROOT_ID } from "./theme";
import "./koshka.css";

/**
 * Shell for /koshka and /koshka/en.
 *
 * The site's headline face has no Cyrillic, so this page brings its own
 * display face (Unbounded, Latin + Cyrillic) and keeps Onest for body text.
 *
 * The wrapper carries the page's light/dark palette (koshka.css). A saved
 * Sun/Moon choice is applied by the small script below before the first
 * paint, so a visitor who picked a theme never sees the other one flash.
 * With no saved choice the page follows the system setting through CSS alone.
 */
const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  variable: "--font-unbounded",
  display: "swap",
});

const applySavedTheme = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="light"||t==="dark")document.getElementById(${JSON.stringify(THEME_ROOT_ID)}).setAttribute("data-theme",t)}catch(e){}`;

export default function KoshkaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id={THEME_ROOT_ID} className={`kl ${unbounded.variable}`} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
      {children}
    </div>
  );
}

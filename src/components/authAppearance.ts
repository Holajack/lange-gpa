/**
 * Look of the Clerk sign-up and sign-in forms on Nuri's dark canvas.
 *
 * `colorNeutral` matters: Clerk draws the "Continue with Google" label, the
 * "or" divider and the outlines from it, and its default is black — which on
 * this dark card left the Google button all but unreadable. A dark form
 * needs a light neutral.
 */
export const AUTH_APPEARANCE = {
  variables: {
    colorPrimary: "#7c5cff",
    colorBackground: "#171022",
    colorForeground: "#f4f0ff",
    colorMutedForeground: "#a89fc4",
    colorNeutral: "#ffffff",
    colorInput: "#241b38",
    colorInputForeground: "#f4f0ff",
    borderRadius: "1rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full",
    card: "w-full",
    headerTitle: "hidden",
    headerSubtitle: "hidden",
  },
};

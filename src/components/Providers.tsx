"use client";

import { useEffect, useState } from "react";
import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useAuthLang } from "@/lib/authLang";

/**
 * Auth + backend providers, keyless-safe.
 *
 * When NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and NEXT_PUBLIC_CONVEX_URL are both
 * set (see docs/SETUP-BACKEND.md), children get ClerkProvider +
 * ConvexProviderWithClerk so `useQuery`/`useMutation`/`useAuth` work anywhere
 * in the tree. When either is absent (the current keyless demo deploy), this
 * renders children unchanged and the app behaves exactly as before.
 *
 * NEXT_PUBLIC_* vars are inlined at build time, so the branch is stable for
 * the lifetime of a deployment. Nothing here imports convex/_generated.
 */
const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

if (process.env.NODE_ENV === "production" && !demoMode && (!clerkKey || !convexUrl)) {
  throw new Error(
    "Nurilang production requires NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and NEXT_PUBLIC_CONVEX_URL. " +
      "Set NEXT_PUBLIC_DEMO_MODE=true only for an intentional non-account demo."
  );
}

const convexClient =
  clerkKey && convexUrl ? new ConvexReactClient(convexUrl) : null;

type ClerkStrings = Awaited<typeof import("@clerk/localizations/ru-RU")>["ruRU"];

/**
 * Clerk's own words (the sign-up and sign-in forms, the account panel) in the
 * visitor's language — see src/lib/authLang.ts for how that is decided. Each
 * language's strings are fetched only when it is the one needed, so English
 * visitors download none. English is Clerk's built-in default.
 */
function useClerkStrings(): ClerkStrings | undefined {
  const lang = useAuthLang();
  const [strings, setStrings] = useState<ClerkStrings | undefined>(undefined);
  useEffect(() => {
    if (lang !== "ru") {
      setStrings(undefined);
      return;
    }
    let cancelled = false;
    import("@clerk/localizations/ru-RU")
      .then((m) => {
        if (cancelled) return;
        // The package leaves a few sign-up strings in English; these are the
        // ones a new person meets on Nuri's form (email + password).
        setStrings({
          ...m.ruRU,
          formFieldInputPlaceholder__signUpPassword: "Придумайте пароль",
          formFieldInput__emailAddress_format: "Например: name@example.com",
          unstable__errors: {
            ...m.ruRU.unstable__errors,
            form_password_length_too_short: "Пароль слишком короткий. Нужно не меньше 8 символов.",
          },
        });
      })
      .catch(() => {
        // offline or blocked: the form stays in English rather than failing
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);
  return strings;
}

function AccountProviders({ clerkKey, children }: { clerkKey: string; children: React.ReactNode }) {
  const localization = useClerkStrings();

  const accountTree = convexClient ? (
    <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  ) : (
    children
  );

  return (
    <ClerkProvider
      publishableKey={clerkKey}
      localization={localization}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/onboarding"
    >
      {accountTree}
    </ClerkProvider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  if (!clerkKey) return <>{children}</>;
  return <AccountProviders clerkKey={clerkKey}>{children}</AccountProviders>;
}

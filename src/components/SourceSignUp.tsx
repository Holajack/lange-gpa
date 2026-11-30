"use client";

import { useEffect, useState } from "react";
import { SignUp } from "@clerk/nextjs";
import { currentSource, type SignupSource } from "@/lib/source";
import { AUTH_APPEARANCE } from "./authAppearance";

/**
 * The Clerk sign-up form, plus one thing: the platform whose link brought the
 * visitor here (src/lib/source.ts) is attached to the new user as
 * `unsafeMetadata.source`, so every account shows where it came from in the
 * Clerk dashboard. No tag, no metadata — the form is otherwise unchanged.
 *
 * The tag is read after mount (it lives in the address bar and in
 * localStorage, neither of which exists on the server), and the form waits
 * that one tick so it is created with the tag already in hand.
 */
export function SourceSignUp() {
  const [ready, setReady] = useState(false);
  const [source, setSource] = useState<SignupSource | null>(null);

  useEffect(() => {
    setSource(currentSource(window.location.search, "sign-up"));
    setReady(true);
  }, []);

  if (!ready) return <div className="min-h-[420px]" aria-hidden />;

  return (
    <SignUp
      unsafeMetadata={source ? { source } : undefined}
      appearance={AUTH_APPEARANCE}
    />
  );
}

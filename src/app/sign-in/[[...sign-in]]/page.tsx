import { SignIn } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { AuthHeading } from "@/components/AuthHeading";
import { AUTH_APPEARANCE } from "@/components/authAppearance";
import { Logo } from "@/components/Logo";

/**
 * Dark-theme Clerk sign-in. The heading and the form follow the visitor's
 * language (src/lib/authLang.ts). Keyless deploys bounce home untouched.
 */
export default function SignInPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/");
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <main className="w-full max-w-md">
        <div className="mb-7 text-center">
          <div className="inline-flex"><Logo size="lg" /></div>
          <AuthHeading mode="sign-in" />
        </div>
        <SignIn appearance={AUTH_APPEARANCE} />
      </main>
    </div>
  );
}

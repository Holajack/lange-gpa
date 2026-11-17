import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { AuthHeading } from "@/components/AuthHeading";
import { SourceSignUp } from "@/components/SourceSignUp";

/**
 * Dark-theme Clerk sign-up (the form itself lives in SourceSignUp, which also
 * records which platform's link brought the visitor). Keyless deploys bounce
 * home untouched.
 */
export default function SignUpPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/");
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <main className="w-full max-w-md">
        <div className="mb-7 text-center">
          <div className="inline-flex"><Logo size="lg" /></div>
          <AuthHeading mode="sign-up" />
        </div>
        <SourceSignUp />
      </main>
    </div>
  );
}

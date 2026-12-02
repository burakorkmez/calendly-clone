import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { OnboardingForm } from "@/components/onboarding-form";
import { Protected } from "@/components/protected";

export const metadata: Metadata = { title: "Set up your page · Slotify" };

export default function OnboardingPage() {
  return (
    <AuthShell>
      <Protected>
        <OnboardingForm />
      </Protected>
    </AuthShell>
  );
}

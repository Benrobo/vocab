import { createFileRoute, redirect } from "@tanstack/react-router";
import { OnboardingSteps } from "@/modules/onboarding/components/onboarding-steps";
import { hasOnboarded } from "@/modules/onboarding/onboarding";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Welcome · Vocab" }] }),
  beforeLoad: () => {
    if (hasOnboarded()) {
      throw redirect({ to: "/", replace: true });
    }
  },
  component: OnboardingSteps,
});

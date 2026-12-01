import { Alert02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  redirect,
  useMatch,
} from "@tanstack/react-router";
import { SoundProvider } from "@web-kits/audio/react";
import { AppLayout } from "@/components/app-layout/app-layout";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { useApplyAppearance } from "@/modules/appearance/hooks/use-appearance";
import { hasOnboarded } from "@/modules/onboarding/onboarding";
import { useSoundsEnabled } from "@/modules/sounds/hooks/use-sounds-enabled";

export const Route = createRootRoute({
  head: () => ({ meta: [{ title: "Vocab" }] }),
  beforeLoad: ({ matches }) => {
    const isOnboarding = matches.some(
      (match) => match.routeId === "/onboarding"
    );

    if (!isOnboarding && !hasOnboarded()) {
      throw redirect({ to: "/onboarding", replace: true });
    }
  },
  component: RootLayout,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
});

function RootLayout() {
  const [areSoundsEnabled] = useSoundsEnabled();
  const onboardingPage = useMatch({ from: "/onboarding", shouldThrow: false });

  useApplyAppearance();

  return (
    <SoundProvider enabled={areSoundsEnabled}>
      <HeadContent />
      {onboardingPage ? (
        <Outlet />
      ) : (
        <AppLayout>
          <Outlet />
        </AppLayout>
      )}
    </SoundProvider>
  );
}

function NotFoundPage() {
  return (
    <>
      <h1 className="sr-only">Page not found</h1>
      <EmptyState
        icon={Search01Icon}
        title="This page doesn’t exist"
        description="The link may be out of date, or the address may have a typo."
      >
        <Button asChild variant="outline" size="lg">
          <Link to="/">Go to today</Link>
        </Button>
      </EmptyState>
    </>
  );
}

function ErrorPage() {
  return (
    <AppLayout>
      <h1 className="sr-only">Error</h1>
      <EmptyState
        icon={Alert02Icon}
        title="Something went wrong"
        description="Vocab couldn’t load this page. Reloading usually fixes it."
      >
        <Button size="lg" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </EmptyState>
    </AppLayout>
  );
}

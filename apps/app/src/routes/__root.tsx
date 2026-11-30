import { Alert02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
} from "@tanstack/react-router";
import { AppLayout } from "@/components/app-layout/app-layout";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export const Route = createRootRoute({
  head: () => ({ meta: [{ title: "Vocab" }] }),
  component: RootLayout,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
});

function RootLayout() {
  return (
    <>
      <HeadContent />
      <AppLayout>
        <Outlet />
      </AppLayout>
    </>
  );
}

function NotFoundPage() {
  return (
    <Empty>
      <h1 className="sr-only">Page not found</h1>
      <EmptyMedia variant="icon">
        <HugeiconsIcon icon={Search01Icon} strokeWidth={1.8} aria-hidden />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>This page doesn’t exist</EmptyTitle>
        <EmptyDescription>
          The link may be out of date, or the address may have a typo.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild variant="outline" size="lg">
          <Link to="/">Go to today</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}

function ErrorPage() {
  return (
    <AppLayout>
      <Empty>
        <h1 className="sr-only">Error</h1>
        <EmptyMedia variant="icon">
          <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} aria-hidden />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>Something went wrong</EmptyTitle>
          <EmptyDescription>
            Vocab couldn’t load this page. Reloading usually fixes it.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="lg" onClick={() => window.location.reload()}>
            Reload
          </Button>
        </EmptyContent>
      </Empty>
    </AppLayout>
  );
}

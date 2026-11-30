import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  AppSidebarNavigation,
  AppTabBar,
} from "@/components/app-layout/app-navigation";
import { Mascot } from "@/components/mascot";
import { Toaster } from "@/components/ui/sonner";
import { useIsDesktopLayout } from "@/hooks/use-media-query";

const MAIN_CONTENT_ID = "main-content";
const TOAST_OFFSET_ABOVE_TAB_BAR =
  "calc(max(0.75rem, env(safe-area-inset-bottom) - 0.75rem) + 4.875rem)";
const TOAST_OFFSET_DESKTOP = "1.75rem";

type AppLayoutProps = {
  children: ReactNode;
};

export function AppLayout({ children }: AppLayoutProps) {
  const isDesktopLayout = useIsDesktopLayout();
  const toastOffset = {
    bottom: isDesktopLayout ? TOAST_OFFSET_DESKTOP : TOAST_OFFSET_ABOVE_TAB_BAR,
    left: 0,
    right: 0,
  };

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <a
        href={`#${MAIN_CONTENT_ID}`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-primary-foreground focus:text-sm"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col border-r px-4 pt-5.5 pb-5 lg:flex">
        <Link
          to="/"
          className="mb-6.5 flex items-center gap-2.5 rounded-md px-2.5 pt-1 font-bold text-[1.1875rem] tracking-[-0.022em]"
        >
          <AppMark />
          Vocab
        </Link>
        <AppSidebarNavigation />
        <p className="mt-auto flex items-center gap-2.5 px-2.5 text-[0.8125rem] text-muted-foreground leading-[1.125rem]">
          <Mascot className="w-8.5 shrink-0" />
          New words arrive every day at midnight UTC.
        </p>
      </aside>

      <main
        id={MAIN_CONTENT_ID}
        className="mx-auto w-full max-w-xl px-5 pt-[calc(env(safe-area-inset-top)+0.625rem)] pb-[calc(env(safe-area-inset-bottom)+7.5rem)] lg:max-w-[62.5rem] lg:px-12 lg:pt-9 lg:pb-16"
      >
        {children}
      </main>

      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-20 h-[env(safe-area-inset-top)] bg-background lg:hidden"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[calc(env(safe-area-inset-bottom)+5.25rem)] bg-linear-to-b from-background/0 to-65% to-background/90 lg:hidden"
      />
      <AppTabBar />
      <Toaster offset={toastOffset} mobileOffset={toastOffset} />
    </div>
  );
}

function AppMark() {
  return (
    <span
      aria-hidden
      className="grid size-8.5 shrink-0 place-items-center rounded-[22.37%] bg-brand shadow-knob [--color-mascot-mark:var(--color-brand-foreground)]"
    >
      <Mascot className="mt-[8%] w-4/5" />
    </span>
  );
}

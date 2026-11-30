import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ACTIVE_FAVOURITES_ICON,
  ACTIVE_HISTORY_ICON,
  ACTIVE_PREFERENCES_ICON,
  ACTIVE_TODAY_ICON,
  FAVOURITES_ICON,
  HISTORY_ICON,
  PREFERENCES_ICON,
  TODAY_ICON,
} from "@/components/app-layout/navigation-icons";

const NAVIGATION_ITEMS = [
  {
    to: "/",
    label: "Today",
    icon: TODAY_ICON,
    activeIcon: ACTIVE_TODAY_ICON,
  },
  {
    to: "/favourites",
    label: "Favourites",
    icon: FAVOURITES_ICON,
    activeIcon: ACTIVE_FAVOURITES_ICON,
  },
  {
    to: "/history",
    label: "History",
    icon: HISTORY_ICON,
    activeIcon: ACTIVE_HISTORY_ICON,
  },
  {
    to: "/preferences",
    label: "Preferences",
    icon: PREFERENCES_ICON,
    activeIcon: ACTIVE_PREFERENCES_ICON,
  },
] as const;

export function AppSidebarNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main">
      <ul className="flex flex-col gap-0.5">
        {NAVIGATION_ITEMS.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              activeOptions={{ exact: true }}
              className="group/nav flex h-10.5 items-center gap-3 rounded-md px-3 font-semibold text-[0.9375rem] text-muted-foreground transition-[background-color,color,box-shadow] duration-150 hover:bg-secondary hover:text-foreground data-[status=active]:bg-card data-[status=active]:text-foreground data-[status=active]:shadow-card motion-reduce:transition-none"
            >
              <HugeiconsIcon
                icon={item.icon}
                altIcon={item.activeIcon}
                showAlt={item.to === pathname}
                size={22}
                className="group-data-[status=active]/nav:text-brand-ink"
                aria-hidden
              />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppTabBar() {
  const pathname = usePathname();
  const activeIndex = NAVIGATION_ITEMS.findIndex(
    (item) => item.to === pathname
  );

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-4.5 bottom-[max(0.75rem,calc(env(safe-area-inset-bottom)-0.75rem))] z-40 mx-auto max-w-md rounded-[2rem] bg-glass p-1 shadow-glass backdrop-blur-[24px] backdrop-saturate-[1.9] lg:hidden"
    >
      <div className="relative">
        {activeIndex >= 0 ? (
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 w-1/4 rounded-[1.75rem] bg-secondary transition-transform duration-[560ms] ease-spring motion-reduce:transition-none"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
        ) : null}
        <ul className="relative grid h-14 grid-cols-4">
          {NAVIGATION_ITEMS.map((item, index) => (
            <li key={item.to}>
              <Link
                to={item.to}
                activeOptions={{ exact: true }}
                className="press flex h-full flex-col items-center justify-center gap-0.5 rounded-[1.75rem] font-semibold text-[0.65625rem] text-muted-foreground tracking-normal data-[status=active]:text-brand-ink"
              >
                <HugeiconsIcon
                  icon={item.icon}
                  altIcon={item.activeIcon}
                  showAlt={index === activeIndex}
                  size={26}
                  aria-hidden
                />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function usePathname(): string {
  return useRouterState({ select: (state) => state.location.pathname });
}

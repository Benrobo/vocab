import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cva } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useIsDesktopLayout } from "@/lib/use-is-desktop-layout";
import { useSound } from "@/lib/use-sound";

const CLOSE_BUTTON_SIZES = { compact: "icon", large: "icon-xs" } as const;

const dialogVariants = cva("gap-0", {
  variants: {
    size: {
      compact: "pt-4",
      large: "overflow-hidden px-0 pt-3 pb-0 sm:max-w-xl",
    },
  },
});

const drawerVariants = cva("", {
  variants: {
    size: {
      compact: "",
      large:
        "inset-x-0 bottom-0 max-h-[calc(100dvh-env(safe-area-inset-top)-0.625rem)] rounded-t-[2.375rem] rounded-b-none px-0 pb-0",
    },
  },
});

const titleVariants = cva("", {
  variants: { size: { compact: "", large: "sr-only" } },
});

const descriptionVariants = cva("", {
  variants: {
    size: { compact: "mt-0.5 px-6 text-center", large: "sr-only" },
  },
});

type AdaptiveSheetSize = keyof typeof CLOSE_BUTTON_SIZES;

type AdaptiveSheetProps = {
  trigger: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  size?: AdaptiveSheetSize;
  leading?: ReactNode;
  children: ReactNode;
};

type SheetBarProps = {
  size: AdaptiveSheetSize;
  leading: ReactNode;
  title: ReactNode;
  close: ReactNode;
};

export function AdaptiveSheet({
  trigger,
  open,
  onOpenChange,
  title,
  description,
  size = "compact",
  leading,
  children,
}: AdaptiveSheetProps) {
  const isDesktopLayout = useIsDesktopLayout();
  const playSound = useSound();

  function changeOpen(isNowOpen: boolean) {
    playSound(isNowOpen ? "open" : "close");
    onOpenChange(isNowOpen);
  }

  if (isDesktopLayout) {
    return (
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent
          showCloseButton={false}
          className={dialogVariants({ size })}
        >
          <SheetBar
            size={size}
            leading={leading}
            title={
              <DialogTitle className={titleVariants({ size })}>
                {title}
              </DialogTitle>
            }
            close={
              <DialogClose asChild>
                <SheetCloseButton size={CLOSE_BUTTON_SIZES[size]} />
              </DialogClose>
            }
          />
          <DialogDescription className={descriptionVariants({ size })}>
            {description}
          </DialogDescription>
          {children}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={changeOpen}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className={drawerVariants({ size })}>
        <SheetBar
          size={size}
          leading={leading}
          title={
            <DrawerTitle className={titleVariants({ size })}>
              {title}
            </DrawerTitle>
          }
          close={
            <DrawerClose asChild>
              <SheetCloseButton size={CLOSE_BUTTON_SIZES[size]} />
            </DrawerClose>
          }
        />
        <DrawerDescription className={descriptionVariants({ size })}>
          {description}
        </DrawerDescription>
        {children}
      </DrawerContent>
    </Drawer>
  );
}

function SheetBar({ size, leading, title, close }: SheetBarProps) {
  if (size === "large") {
    return (
      <div className="flex shrink-0 items-center justify-between gap-3 pt-0.5 pr-4 pb-1 pl-5">
        {leading}
        {title}
        {close}
      </div>
    );
  }

  return (
    <div className="-mx-2 grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center">
      <span aria-hidden />
      <div className="text-center">{title}</div>
      {close}
    </div>
  );
}

function SheetCloseButton(props: ComponentProps<typeof Button>) {
  return (
    <Button variant="secondary" aria-label="Close" {...props}>
      <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} aria-hidden />
    </Button>
  );
}

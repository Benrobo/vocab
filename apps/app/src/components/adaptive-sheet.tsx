import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
import { useIsDesktopLayout } from "@/hooks/use-media-query";
import { useSound } from "@/hooks/use-sound";

const DESCRIPTION_CLASS = "mt-0.5 px-6 text-center";

type AdaptiveSheetProps = {
  trigger: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
};

export function AdaptiveSheet({
  trigger,
  open,
  onOpenChange,
  title,
  description,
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
        <DialogContent showCloseButton={false} className="gap-0 pt-4">
          <SheetBar
            title={<DialogTitle>{title}</DialogTitle>}
            close={
              <DialogClose asChild>
                <SheetCloseButton />
              </DialogClose>
            }
          />
          <DialogDescription className={DESCRIPTION_CLASS}>
            {description}
          </DialogDescription>
          <SheetBody>{children}</SheetBody>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={changeOpen}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent>
        <SheetBar
          title={<DrawerTitle>{title}</DrawerTitle>}
          close={
            <DrawerClose asChild>
              <SheetCloseButton />
            </DrawerClose>
          }
        />
        <DrawerDescription className={DESCRIPTION_CLASS}>
          {description}
        </DrawerDescription>
        <SheetBody>{children}</SheetBody>
      </DrawerContent>
    </Drawer>
  );
}

function SheetBar({ title, close }: { title: ReactNode; close: ReactNode }) {
  return (
    <div className="-mx-2 grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center">
      <span aria-hidden />
      <div className="text-center">{title}</div>
      {close}
    </div>
  );
}

function SheetBody({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-2 -mb-4 min-h-0 overflow-y-auto px-2 pb-4">
      {children}
    </div>
  );
}

function SheetCloseButton(props: ComponentProps<typeof Button>) {
  return (
    <Button variant="secondary" size="icon" aria-label="Close" {...props}>
      <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} aria-hidden />
    </Button>
  );
}

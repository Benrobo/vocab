import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { toast } from "sonner";

type ToastOptions = {
  id?: string;
};

export function showToast(
  message: string,
  icon: IconSvgElement,
  { id }: ToastOptions = {}
): void {
  toast.custom(() => <ToastMessage message={message} icon={icon} />, { id });
}

function ToastMessage({
  message,
  icon,
}: {
  message: string;
  icon: IconSvgElement;
}) {
  return (
    <div className="mx-auto flex h-10.5 w-fit items-center gap-2 rounded-full bg-primary pr-4 pl-3.5 font-semibold text-primary-foreground text-sm tracking-[-0.01em] shadow-toast">
      <HugeiconsIcon
        icon={icon}
        strokeWidth={2}
        className="size-4.5 text-brand"
        aria-hidden
      />
      {message}
    </div>
  );
}

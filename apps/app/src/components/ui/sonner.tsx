import type { ComponentProps } from "react";
import { Toaster as Sonner } from "sonner";

function Toaster({ ...props }: ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      position="bottom-center"
      gap={8}
      visibleToasts={2}
      toastOptions={{ unstyled: true, classNames: { toast: "w-full" } }}
      {...props}
    />
  );
}

export { Toaster };

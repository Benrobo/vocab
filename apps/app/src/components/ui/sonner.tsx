import { Toaster as Sonner, type ToasterProps } from "sonner";

const TOAST_CLASS_NAMES = {
  toast:
    "scheme-dark inset-x-0 mx-auto flex w-fit! max-w-[calc(100%-2rem)] items-start gap-2 rounded-[1rem] bg-toast py-2.25 pr-3.5 pl-2.75 font-medium font-sans text-[0.84375rem] text-foreground leading-4.5 shadow-toast inset-ring inset-ring-border",
  icon: "-m-px shrink-0 [&_svg]:size-5",
  info: "[&_[data-icon]]:text-brand",
  error: "[&_[data-icon]]:text-destructive",
};

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      expand
      gap={10}
      toastOptions={{ unstyled: true, classNames: TOAST_CLASS_NAMES }}
      {...props}
    />
  );
}

export { Toaster };

import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

const buttonVariants = cva(
  "group/button press inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-35 [&_svg:not([class*='size-'])]:size-5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-press",
        outline: "bg-raised text-foreground shadow-raised",
        glass:
          "bg-glass text-foreground shadow-glass backdrop-blur-[24px] backdrop-saturate-[1.9]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-accent aria-expanded:bg-accent",
        ghost:
          "text-muted-foreground hover:bg-secondary hover:text-foreground aria-expanded:bg-secondary aria-expanded:text-foreground",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/15",
        link: "text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground",
      },
      size: {
        default: "h-14 px-6 text-[1.0625rem] tracking-[-0.015em]",
        xs: "h-8 gap-1.5 px-3 text-[0.8125rem] [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-10 px-4 text-[0.9375rem]",
        lg: "h-14 px-7 text-[1.0625rem] tracking-[-0.015em]",
        icon: "size-11 [--press-scale:0.9]",
        "icon-xs":
          "size-8 [--press-scale:0.9] [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-10 [--press-scale:0.9]",
        "icon-lg":
          "size-13 [--press-scale:0.9] [&_svg:not([class*='size-'])]:size-5.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  type,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={asChild ? undefined : (type ?? "button")}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };

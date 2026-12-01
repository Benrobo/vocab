import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { type ComponentProps, createContext, useContext } from "react";
import { cn } from "@/utils/cn";

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold text-muted-foreground text-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45 data-[state=on]:text-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "transition-colors hover:bg-accent data-[state=on]:bg-accent",
        outline:
          "border border-input transition-colors hover:bg-accent data-[state=on]:bg-accent",
        segmented:
          "transition-colors data-[state=on]:bg-card data-[state=on]:shadow-thumb",
        tile: "press flex-col gap-2 rounded-2xl",
        card: "press justify-start gap-3.5 whitespace-normal rounded-2xl bg-card text-left shadow-card data-[state=on]:shadow-selected",
      },
      size: {
        default: "h-9 min-w-9 px-3",
        sm: "h-8 min-w-8 px-2.5",
        lg: "h-10 min-w-10 px-4",
        auto: "h-auto min-w-0 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

type ToggleGroupStyle = VariantProps<typeof toggleVariants>;

const ToggleGroupContext = createContext<ToggleGroupStyle>({
  variant: "default",
  size: "default",
});

function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: ComponentProps<typeof ToggleGroupPrimitive.Root> & ToggleGroupStyle) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      className={cn(
        "group/toggle-group inline-flex w-fit items-center gap-1 data-vertical:flex-col data-vertical:items-stretch data-[variant=segmented]:gap-0 data-[variant=segmented]:rounded-full data-[variant=segmented]:bg-secondary data-[variant=segmented]:p-0.75 data-[variant=tile]:items-stretch data-[variant=tile]:gap-2.5",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: ComponentProps<typeof ToggleGroupPrimitive.Item> & ToggleGroupStyle) {
  const groupStyle = useContext(ToggleGroupContext);
  const itemVariant = variant ?? groupStyle.variant;
  const itemSize = size ?? groupStyle.size;

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={itemVariant}
      data-size={itemSize}
      className={cn(
        "shrink-0 focus-visible:z-10",
        toggleVariants({ variant: itemVariant, size: itemSize }),
        className
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  );
}

function ToggleGroupCheck({ className }: { className?: string }) {
  return (
    <span
      data-slot="toggle-group-check"
      className={cn(
        "grid size-4.5 shrink-0 place-items-center rounded-full text-brand-foreground inset-ring-[1.5px] inset-ring-input transition-colors duration-200 group-data-[state=on]/toggle:bg-brand group-data-[state=on]/toggle:inset-ring-0",
        className
      )}
    >
      <HugeiconsIcon
        icon={Tick02Icon}
        strokeWidth={3}
        className="size-2/3 opacity-0 group-data-[state=on]/toggle:opacity-100"
        aria-hidden
      />
    </span>
  );
}

export { ToggleGroup, ToggleGroupCheck, ToggleGroupItem };

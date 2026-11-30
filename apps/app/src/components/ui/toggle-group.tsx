import { cva, type VariantProps } from "class-variance-authority";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { type ComponentProps, createContext, useContext } from "react";
import { cn } from "@/utils/cn";

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-semibold text-muted-foreground text-sm outline-none transition-[background-color,color,box-shadow] duration-200 ease-out-soft hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-45 data-[state=on]:text-foreground motion-reduce:transition-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "hover:bg-accent data-[state=on]:bg-accent",
        outline:
          "border border-input hover:bg-accent data-[state=on]:bg-accent",
        segmented: "data-[state=on]:bg-card data-[state=on]:shadow-thumb",
        tile: "press flex-col gap-2 rounded-2xl",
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

export { ToggleGroup, ToggleGroupItem };

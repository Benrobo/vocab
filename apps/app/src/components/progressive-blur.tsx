import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils/cn";

const BLUR_LAYERS = {
  top: [
    "backdrop-blur-[1px] mask-b-to-100%",
    "backdrop-blur-[2px] mask-b-to-75%",
    "backdrop-blur-[4px] mask-b-to-50%",
    "backdrop-blur-[8px] mask-b-to-25%",
  ],
  bottom: [
    "backdrop-blur-[1px] mask-t-to-100%",
    "backdrop-blur-[2px] mask-t-to-75%",
    "backdrop-blur-[4px] mask-t-to-50%",
    "backdrop-blur-[8px] mask-t-to-25%",
  ],
} as const;

const progressiveBlurVariants = cva(
  "pointer-events-none absolute inset-x-0 z-10 h-24",
  {
    variants: {
      edge: {
        top: "top-0",
        bottom: "bottom-0",
      },
    },
  }
);

type ProgressiveBlurProps = {
  edge: NonNullable<VariantProps<typeof progressiveBlurVariants>["edge"]>;
};

export function ProgressiveBlur({ edge }: ProgressiveBlurProps) {
  return (
    <div aria-hidden className={progressiveBlurVariants({ edge })}>
      {BLUR_LAYERS[edge].map((layerClassName) => (
        <div
          key={layerClassName}
          className={cn("absolute inset-0", layerClassName)}
        />
      ))}
    </div>
  );
}

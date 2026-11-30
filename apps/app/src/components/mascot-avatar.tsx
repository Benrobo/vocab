import type { ComponentProps } from "react";
import { Mascot } from "@/components/mascot";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type MascotAvatarProps = Pick<
  ComponentProps<typeof Avatar>,
  "size" | "className"
> & {
  isStill?: boolean;
};

export function MascotAvatar({ size, isStill, className }: MascotAvatarProps) {
  return (
    <Avatar aria-hidden size={size} className={className}>
      <AvatarFallback>
        <Mascot isCropped isStill={isStill} className="w-full" />
      </AvatarFallback>
    </Avatar>
  );
}

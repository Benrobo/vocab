import { SoundProvider } from "@web-kits/audio/react";
import type { ReactNode } from "react";
import { useSoundsEnabled } from "@/modules/sounds/sounds";

type SoundsProviderProps = {
  children: ReactNode;
};

export function SoundsProvider({ children }: SoundsProviderProps) {
  const isEnabled = useSoundsEnabled();

  return <SoundProvider enabled={isEnabled}>{children}</SoundProvider>;
}

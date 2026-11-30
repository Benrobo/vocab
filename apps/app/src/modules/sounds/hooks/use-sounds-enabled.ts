import { z } from "zod";
import { useStorage } from "@/hooks/use-storage";

const soundsEnabledSchema = z.boolean().catch(true);

export function useSoundsEnabled() {
  return useStorage("vocab:sounds", soundsEnabledSchema);
}

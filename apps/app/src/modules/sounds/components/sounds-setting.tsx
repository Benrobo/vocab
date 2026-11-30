import { Switch } from "@/components/ui/switch";
import { useSound } from "@/lib/use-sound";
import { PreferenceRow } from "@/modules/preferences/components/preferences-section";
import { changeSoundsEnabled, useSoundsEnabled } from "@/modules/sounds/sounds";

export function SoundsSetting() {
  const isEnabled = useSoundsEnabled();
  const playSound = useSound();

  function switchSounds(isNowEnabled: boolean) {
    playSound("select");
    changeSoundsEnabled(isNowEnabled);
  }

  return (
    <PreferenceRow
      label="Interface sounds"
      control={
        <Switch
          aria-label="Interface sounds"
          checked={isEnabled}
          onCheckedChange={switchSounds}
        />
      }
    />
  );
}

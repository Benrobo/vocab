import { Switch } from "@/components/ui/switch";
import { useSound } from "@/hooks/use-sound";
import { PreferenceRow } from "@/modules/preferences/components/preferences-section";
import { useSoundsEnabled } from "@/modules/sounds/hooks/use-sounds-enabled";

export function SoundsSetting() {
  const [isEnabled, saveIsEnabled] = useSoundsEnabled();
  const playSound = useSound();

  function switchSounds(isNowEnabled: boolean) {
    playSound("select");
    saveIsEnabled(isNowEnabled);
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

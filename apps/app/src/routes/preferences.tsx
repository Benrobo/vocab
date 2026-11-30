import { createFileRoute } from "@tanstack/react-router";
import { Mascot } from "@/components/mascot";
import { PageHeader } from "@/components/page-header";
import { AppearanceSetting } from "@/modules/appearance/components/appearance-setting";
import { DailyWordCountSetting } from "@/modules/daily-words/components/daily-word-count-setting";
import {
  PreferenceRow,
  PreferencesSection,
} from "@/modules/preferences/components/preferences-section";
import { SoundsSetting } from "@/modules/sounds/components/sounds-setting";
import { vocabularyLibrary } from "@/modules/vocabulary/vocabulary-library";

export const Route = createFileRoute("/preferences")({
  head: () => ({ meta: [{ title: "Preferences · Vocab" }] }),
  loader: () => ({ libraryWordCount: vocabularyLibrary.length }),
  codeSplitGroupings: [["loader", "component"]],
  component: PreferencesPage,
});

function PreferencesPage() {
  const { libraryWordCount } = Route.useLoaderData();

  return (
    <>
      <PageHeader title="Preferences" />
      <div className="lg:max-w-180">
        <PreferencesSection
          title="Daily words"
          footer="This draws new words for today."
        >
          <DailyWordCountSetting />
        </PreferencesSection>
        <PreferencesSection title="Appearance">
          <AppearanceSetting />
        </PreferencesSection>
        <PreferencesSection
          title="Sounds"
          footer="Soft sounds when you change a setting, open a sheet or turn a page. They stay off while your device is set to reduce motion."
        >
          <SoundsSetting />
        </PreferencesSection>
        <PreferencesSection title="About">
          <PreferenceRow
            label="Words in the library"
            value={libraryWordCount}
          />
          <PreferenceRow label="Spelling" value="British English" />
          <PreferenceRow label="Licence" value="MIT" />
        </PreferencesSection>
        <p className="flex flex-col items-center gap-2 pt-1.5 pb-3 text-[0.8125rem] text-muted-foreground">
          <Mascot className="w-12" />
          Vocab is free and open source.
        </p>
      </div>
    </>
  );
}

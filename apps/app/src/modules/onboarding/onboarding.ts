import { z } from "zod";
import { storage } from "@/lib/storage";
import {
  LEARNING_PREFERENCES_KEY,
  type LearningPreferences,
} from "@/modules/preferences/learning-preferences";

const ONBOARDED_KEY = "vocab:onboarded";

const onboardedSchema = z.boolean().catch(false);

export function hasOnboarded(): boolean {
  return onboardedSchema.parse(storage.get(ONBOARDED_KEY));
}

export function finishOnboarding(preferences: LearningPreferences): void {
  storage.set(LEARNING_PREFERENCES_KEY, preferences);
  storage.remove("vocab:daily-selection");
  storage.set(ONBOARDED_KEY, true);
}

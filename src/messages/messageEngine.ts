import { defaultMessagesEn } from "./defaultMessages.en";
import { defaultMessagesIt } from "./defaultMessages.it";
import type { GuardianMessage, Language, TriggerType } from "../shared/types";

const MESSAGES: Record<Language, GuardianMessage[]> = {
  en: defaultMessagesEn,
  it: defaultMessagesIt,
};

/** Replace {{name}} placeholders with values from the context. */
export function interpolate(
  template: string,
  values: Record<string, string | number | undefined>,
): string {
  return template.replace(/{{(\w+)}}/g, (_, key) => String(values[key] ?? "that item"));
}

/**
 * Pick a message for a trigger, preferring ones that fit the severity and are
 * off cooldown. Falls back gracefully so a message is always returned when the
 * trigger has any at all.
 */
export function selectMessage(
  trigger: TriggerType,
  severity: number,
  history: Record<string, number>,
  now = Date.now(),
  random: () => number = Math.random,
  language: Language = "en",
): GuardianMessage | undefined {
  const forTrigger = MESSAGES[language].filter((message) => message.trigger === trigger);
  if (!forTrigger.length) return undefined;

  const inRange = forTrigger.filter(
    (message) => severity >= message.minSeverity && severity <= message.maxSeverity,
  );
  const cooled = inRange.filter((message) => {
    const seen = history[message.id] || 0;
    return !message.cooldownMinutes || now - seen >= message.cooldownMinutes * 60_000;
  });

  const candidates = cooled.length ? cooled : inRange.length ? inRange : forTrigger;
  const totalWeight = candidates.reduce((sum, item) => sum + (item.weight || 1), 0);
  let roll = random() * totalWeight;
  return candidates.find((item) => (roll -= item.weight || 1) <= 0) || candidates[0];
}

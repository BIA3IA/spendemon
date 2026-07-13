import { defaultMessagesIt } from "./defaultMessages.it";
import type { GuardianMessage, TriggerType } from "../shared/types";

export function interpolate(template: string, values: Record<string, string | number | undefined>): string {
  return template.replace(/{{(\w+)}}/g, (_, key) => String(values[key] ?? "—"));
}

export function selectMessage(
  trigger: TriggerType,
  severity: number,
  _context: Record<string, string | number | undefined>,
  history: Record<string, number>,
  now = Date.now(),
  random: () => number = Math.random
): GuardianMessage | undefined {
  const forTrigger = defaultMessagesIt.filter((message) => message.trigger === trigger);
  if (!forTrigger.length) return undefined;
  const inRange = forTrigger.filter((message) => severity >= message.minSeverity && severity <= message.maxSeverity);
  const cooled = inRange.filter((message) => {
    const seen = history[message.id] || 0;
    return !message.cooldownMinutes || now - seen >= message.cooldownMinutes * 60_000;
  });
  const candidates = cooled.length ? cooled : inRange.length ? inRange : forTrigger;
  const total = candidates.reduce((sum, item) => sum + (item.weight || 1), 0);
  let roll = random() * total;
  return candidates.find((item) => (roll -= item.weight || 1) <= 0) || candidates[0];
}

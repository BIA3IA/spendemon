import { defaultMessagesIt } from "./defaultMessages.it";
import type { GuardianMessage, TriggerType } from "../shared/types";

export function interpolate(template: string, values: Record<string, string | number | undefined>): string {
  return template.replace(/{{(\w+)}}/g, (_, key) => String(values[key] ?? "—"));
}

export function selectMessage(trigger: TriggerType, severity: number, context: Record<string, string | number | undefined>, history: Record<string, number>, now = Date.now()): GuardianMessage | undefined {
  const eligible = defaultMessagesIt.filter((message) => {
    const seen = history[message.id] || 0;
    const cooled = !message.cooldownMinutes || now - seen >= message.cooldownMinutes * 60_000;
    return message.trigger === trigger && severity >= message.minSeverity && severity <= message.maxSeverity && cooled && (!message.requiresKnownPrice || context.price !== undefined);
  });
  const candidates = eligible.length ? eligible : defaultMessagesIt.filter((message) => message.trigger === trigger);
  if (!candidates.length) return undefined;
  const total = candidates.reduce((sum, item) => sum + (item.weight || 1), 0);
  let roll = Math.random() * total;
  return candidates.find((item) => (roll -= item.weight || 1) <= 0) || candidates[0];
}

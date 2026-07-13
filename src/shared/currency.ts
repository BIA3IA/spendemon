import type { Money } from "./types";

const CURRENCIES: Record<string, string> = { "€": "EUR", "$": "USD", "£": "GBP", "¥": "JPY" };

export function parsePrice(input: string): Money | null {
  const text = input.replace(/\u00a0/g, " ").trim();
  if (/\b(rating|review|stars?|stelle)\b|\bsu\s+\d+(?:[.,]\d+)?\b/i.test(text)) return null;
  const match = text.match(/(?:€|\$|£|¥|EUR|USD|GBP|JPY)?\s*([\d]{1,3}(?:[.\s,]\d{3})*(?:[,.]\d{1,2})?|\d+(?:[,.]\d{1,2})?)\s*(€|\$|£|¥|EUR|USD|GBP|JPY)?/i);
  if (!match) return null;
  const raw = match[1].replace(/\s/g, "");
  const lastComma = raw.lastIndexOf(","); const lastDot = raw.lastIndexOf(".");
  const decimalAt = Math.max(lastComma, lastDot);
  const normalized = decimalAt >= 0 && raw.length - decimalAt <= 3
    ? raw.slice(0, decimalAt).replace(/[.,]/g, "") + "." + raw.slice(decimalAt + 1)
    : raw.replace(/[.,]/g, "");
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000) return null;
  const symbol = (match[2] || match[0].match(/€|\$|£|¥|EUR|USD|GBP|JPY/i)?.[0] || "EUR").toUpperCase();
  return { amount, currency: CURRENCIES[symbol] || symbol, confidence: /€|\$|£|¥|EUR|USD|GBP|JPY/i.test(text) ? .9 : .55 };
}

export function formatMoney(amount?: number, currency = "EUR"): string {
  if (amount === undefined) return "prezzo non rilevato";
  return new Intl.NumberFormat("it-IT", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}

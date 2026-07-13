import { describe, expect, it } from "vitest";
import { nextPhrase, PHRASES } from "../../content/phrases";

describe("phrase repertoire", () => {
  it("offers hundreds of unique phrases", () => {
    expect(PHRASES.length).toBeGreaterThanOrEqual(200);
    expect(new Set(PHRASES).size).toBe(PHRASES.length);
  });
  it("never repeats a phrase until the whole bag is exhausted", () => {
    const seen = new Set<string>();
    for (let i = 0; i < PHRASES.length; i++) seen.add(nextPhrase());
    expect(seen.size).toBe(PHRASES.length);
  });
});

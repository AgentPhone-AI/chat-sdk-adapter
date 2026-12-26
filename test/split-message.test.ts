import { describe, expect, it } from "vitest";
import { splitMessage } from "../src/split-message";

describe("splitMessage", () => {
  it.each(["👨‍👩‍👧‍👦", "🇮🇳", "👍🏽", "❤️"])("never cuts %s in half", (emoji) => {
    // Shift the emoji across the limit so every possible cut is tried.
    for (let pad = 0; pad < emoji.length; pad++) {
      const text = "a".repeat(pad) + emoji.repeat(900);
      const parts = splitMessage(text);
      expect(parts.join("")).toBe(text);
      expect(parts.length).toBeGreaterThan(1);
      for (const part of parts) {
        expect(part.length).toBeLessThanOrEqual(1600);
        expect(part.replaceAll(emoji, "")).toMatch(/^a*$/);
      }
    }
  });

  it("keeps the indentation of the line after a break", () => {
    const first = "x".repeat(1500);
    const second = "    indented " + "y".repeat(500);
    expect(splitMessage(`${first}\n${second}`)).toEqual([first, second]);
  });

  it.each(["\r\n", "\r\n\r\n"])("drops the whole of a %j break", (lineBreak) => {
    const [first, second] = ["x".repeat(1500), "y".repeat(500)];
    expect(splitMessage(first + lineBreak + second)).toEqual([first, second]);
  });

  it("sends no blank parts", () => {
    expect(splitMessage(" ".repeat(1700) + "hi").every((p) => p.trim())).toBe(true);
    expect(splitMessage("")).toEqual([""]);
  });
});

import { describe, expect, it } from "vitest";
import { resolveFlag } from "./flags";

describe("resolveFlag", () => {
  it("keeps emoji flags", () => {
    expect(resolveFlag("🇸🇽")).toEqual({ kind: "emoji", value: "🇸🇽" });
  });

  it("does not load flags from the copied company site", () => {
    expect(resolveFlag("/flags/nl.svg")).toEqual({ kind: "image", value: "/flags/nl.svg" });
    expect(resolveFlag("https://skyvipservices.com/flags/nl.svg")).toEqual({
      kind: "emoji",
      value: "🏳️",
    });
  });
});

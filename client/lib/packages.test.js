import { describe, expect, it } from "vitest";
import { matchPackage, parsePassengerCount } from "./packages";

const packages = [
  { name: "VIP Meet & Greet" },
  { name: "VIP Terminal" },
  { name: "Standard Greeting" },
  { name: "VIP Private Suite" },
];

describe("matchPackage", () => {
  it("matches Private Suite instead of falling back to Meet & Greet", () => {
    expect(matchPackage(packages, "VIP Private Suite")?.name).toBe("VIP Private Suite");
  });

  it("matches Meet & Greet from a partial service name", () => {
    expect(matchPackage(packages, "Meet & Greet")?.name).toBe("VIP Meet & Greet");
  });

  it("returns null when the requested package is missing", () => {
    expect(matchPackage(packages.slice(0, 3), "VIP Private Suite")).toBeNull();
  });
});

describe("parsePassengerCount", () => {
  it("reads a leading passenger number from search text", () => {
    expect(parsePassengerCount("3 adults")).toBe(3);
    expect(parsePassengerCount("1 adult • no children")).toBe(1);
  });
});

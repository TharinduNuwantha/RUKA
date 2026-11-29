import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("Design System Utilities & Components", () => {
  it("cn merges Tailwind classes and conditionals accurately", () => {
    expect(cn("bg-red-500", true && "text-white", false && "hidden")).toBe("bg-red-500 text-white");
    expect(cn("p-4", "p-2")).toBe("p-2");
  });

  it("handles Sri Lankan phone normalization correctly", () => {
    const normalize = (input: string) => {
      let raw = input.replace(/[^0-9]/g, "");
      if (raw.startsWith("0")) raw = raw.substring(1);
      if (raw.startsWith("94")) raw = raw.substring(2);
      return `+94${raw}`;
    };

    expect(normalize("0771234567")).toBe("+94771234567");
    expect(normalize("+94 77 123 4567")).toBe("+94771234567");
    expect(normalize("712345678")).toBe("+94712345678");
  });
});

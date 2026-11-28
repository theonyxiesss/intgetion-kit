import { describe, expect, it } from "vitest";
import * as kit from "./index";

describe("package root exports the full logger API", () => {
  it("exports logger as an object", () => {
    expect(typeof kit.logger).toBe("object");
    expect(kit.logger).not.toBeNull();
  });

  it.each([
    "reportError",
    "reportWarning",
    "createLogger",
    "scrubText",
    "describeError",
  ] as const)("exports %s as a function", (name) => {
    expect(typeof kit[name]).toBe("function");
  });
});

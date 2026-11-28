import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  exports: Record<string, string>;
};

const subpaths = Object.entries(pkg.exports).filter(([key]) => key !== ".");

const FORBIDDEN = /^(postgres|drizzle-orm(\/.*)?|pino(\/.*)?|node:.*|fs(\/.*)?|crypto)$/;

function specifiers(source: string): string[] {
  const found: string[] = [];
  const re = /(?:from\s+|import\s*\(\s*|import\s+|require\(\s*)["']([^"']+)["']/g;
  for (const m of source.matchAll(re)) found.push(m[1]);
  return found;
}

function resolveRelative(from: string, spec: string): string {
  const base = resolve(dirname(from), spec);
  for (const candidate of [base, `${base}.ts`, `${base}/index.ts`]) {
    if (existsSync(candidate) && candidate.endsWith(".ts")) return candidate;
  }
  throw new Error(`Cannot resolve ${spec} from ${from}`);
}

function collectViolations(entry: string): string[] {
  const seen = new Set<string>();
  const violations: string[] = [];
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const spec of specifiers(readFileSync(file, "utf8"))) {
      if (spec.startsWith(".")) visit(resolveRelative(file, spec));
      else if (FORBIDDEN.test(spec)) violations.push(`${file} imports ${spec}`);
    }
  };
  visit(entry);
  return violations;
}

describe("client-safe subpath exports", () => {
  it("lists at least one subpath", () => {
    expect(subpaths.length).toBeGreaterThan(0);
  });

  it.each(subpaths)("%s (%s) has no server-only imports", (_name, target) => {
    expect(collectViolations(resolve(root, target))).toEqual([]);
  });

  it("detects a server-only import (self-check)", () => {
    expect(collectViolations(resolve(root, "src/telegram-actions.ts")).length).toBeGreaterThan(0);
    expect(collectViolations(resolve(root, "src/telegram-bot.ts")).length).toBeGreaterThan(0);
  });
});

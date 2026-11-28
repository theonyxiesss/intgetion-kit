import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("shared postgres client", () => {
  const original = process.env.DATABASE_URL;

  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    if (original === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = original;
  });

  it("returns the same client on every call", async () => {
    process.env.DATABASE_URL = "postgres://u:p@127.0.0.1:1/x";
    const { getSqlClient } = await import("./db");
    expect(getSqlClient()).toBe(getSqlClient());
  });

  it("builds getDb on the shared client", async () => {
    process.env.DATABASE_URL = "postgres://u:p@127.0.0.1:1/x";
    const { getDb, getSqlClient } = await import("./db");
    expect(getDb()).toBe(getDb());
    expect((getDb() as unknown as { $client: unknown }).$client).toBe(getSqlClient());
  });

  it("throws without DATABASE_URL", async () => {
    delete process.env.DATABASE_URL;
    const { getDb, getSqlClient } = await import("./db");
    expect(() => getSqlClient()).toThrow("DATABASE_URL is not set");
    expect(() => getDb()).toThrow("DATABASE_URL is not set");
  });
});

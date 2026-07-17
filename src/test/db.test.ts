import { afterEach, describe, expect, it } from "vitest";
import { createTestDatabase } from "./helpers/test-db";

describe("database migrations", () => {
  let closeDb: (() => void) | null = null;

  afterEach(() => {
    closeDb?.();
    closeDb = null;
  });

  it("creates church domain tables", async () => {
    const { client, close } = await createTestDatabase();
    closeDb = close;

    const tables = await client.select<{ name: string }>(
      `SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name`
    );

    expect(tables.map((table) => table.name)).toEqual(
      expect.arrayContaining([
        "teams",
        "members",
        "visitors",
        "ministries",
        "ministry_members",
        "financial_entries",
        "assets",
        "events",
        "staff",
      ])
    );
  });
});

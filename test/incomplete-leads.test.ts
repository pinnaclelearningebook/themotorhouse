import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * A row with no contact details is not a lead (CLAUDE.md section 9).
 *
 * The inbox has hidden incomplete rows since 15 October 2026; the
 * pipeline board carded them until 4 December 2026, when the owner
 * decided the board follows the same rule. So the rule lives in one
 * function, `excludeIncomplete`, and this file checks two things: that
 * the board really leaves an incomplete row out, run against a fake
 * database that applies the filters it is given, and that no listing
 * writes the rule out by hand where it could drift.
 */

type Row = Record<string, unknown>;

/**
 * Just enough of the Supabase query builder to run `pipelineBoard()`.
 * Filters are applied, not merely recorded, so a missing filter shows
 * up as a card on the board rather than as a missing method call.
 */
function fakeDb(tables: Record<string, Row[]>) {
  return {
    from(table: string) {
      let rows = [...(tables[table] ?? [])];
      const builder = {
        select: () => builder,
        order: () => builder,
        limit: () => builder,
        in: (column: string, values: unknown[]) => {
          rows = rows.filter((row) => values.includes(row[column]));
          return builder;
        },
        eq: (column: string, value: unknown) => {
          rows = rows.filter((row) => row[column] === value);
          return builder;
        },
        is: (column: string, value: null) => {
          rows = rows.filter((row) => (row[column] ?? null) === value);
          return builder;
        },
        not: (column: string, operator: string, value: unknown) => {
          if (operator === "is" && value === null) {
            rows = rows.filter((row) => row[column] != null);
          } else if (operator === "in") {
            const list = String(value).replace(/[()]/g, "").split(",");
            rows = rows.filter((row) => !list.includes(String(row[column])));
          }
          return builder;
        },
        // excludeTestLeads: (source is null or source != admin-test).
        or: () => {
          rows = rows.filter((row) => row.source == null || row.source !== "admin-test");
          return builder;
        },
        then: (resolve: (value: { data: Row[]; count: number }) => unknown) =>
          resolve({ data: rows, count: rows.length }),
      };
      return builder;
    },
  };
}

const lead = (over: Row): Row => ({
  reg: "AB12CDE",
  name: "Sam Seller",
  status: "new",
  source: null,
  sold_price: null,
  vehicle_id: null,
  channel_decided: null,
  channel_recommended: null,
  created_at: "2026-12-01T10:00:00Z",
  updated_at: "2026-12-01T10:00:00Z",
  next_contact_date: null,
  redacted_at: null,
  completed_at: "2026-12-01T10:05:00Z",
  ...over,
});

const tables: Record<string, Row[]> = {};
vi.mock("@/lib/db", () => ({ db: () => fakeDb(tables) }));

beforeEach(() => {
  tables.leads = [
    lead({ id: "complete-new", reg: "CO01MPL" }),
    lead({ id: "complete-offered", reg: "CO02MPL", status: "offered" }),
    // Confirmed the car, left before the contact step.
    lead({ id: "incomplete-new", reg: "IN01CMP", name: null, completed_at: null }),
    lead({ id: "incomplete-contacted", reg: "IN02CMP", name: null, completed_at: null, status: "contacted" }),
  ];
});

describe("the pipeline board", () => {
  it("cards only leads someone can be contacted about", async () => {
    const { pipelineBoard } = await import("@/lib/admin/pipeline");
    const board = await pipelineBoard();
    const carded = board.columns.flatMap((column) => column.cards.map((card) => card.id));
    expect(carded.sort()).toEqual(["complete-new", "complete-offered"]);
  });

  it("would card them without the shared filter, so the test can fail", async () => {
    // The fake really filters: drop completed_at from every row and the
    // incomplete ones are indistinguishable, so both appear.
    tables.leads = tables.leads.map((row) => ({ ...row, completed_at: "2026-12-01T10:05:00Z" }));
    const { pipelineBoard } = await import("@/lib/admin/pipeline");
    const board = await pipelineBoard();
    expect(board.columns.flatMap((column) => column.cards)).toHaveLength(4);
  });
});

describe("the incomplete rule", () => {
  const read = (file: string) => readFileSync(join("lib", "admin", file), "utf8");

  it("is one function, used by the inbox, the sidebar count and the board", () => {
    expect(read("exclusions.ts")).toMatch(
      /export function excludeIncomplete[\s\S]*\.not\("completed_at", "is", null\)/,
    );
    for (const file of ["inbox-query.ts", "counts.ts", "pipeline.ts"]) {
      expect(read(file), `${file} does not use excludeIncomplete`).toMatch(
        /excludeIncomplete\(/,
      );
    }
  });

  it("is not written out by hand anywhere else", () => {
    for (const file of ["inbox-query.ts", "counts.ts", "pipeline.ts", "inbox.ts", "followups.ts"]) {
      expect(read(file), `${file} rolls its own incomplete filter`).not.toMatch(
        /\.not\("completed_at"/,
      );
    }
  });
});

import { mapFinancialEntryRow } from "../mappers";
import type { SqlClient } from "../sql-client";
import type { FinancialEntry, FinancialKind } from "../types";

const SELECT = `
  SELECT f.*, m.name AS member_name
  FROM financial_entries f
  LEFT JOIN members m ON m.id = f.member_id
`;

export async function listTeamFinancialEntries(
  client: SqlClient,
  teamId: number,
  filters?: { kind?: FinancialKind; startDate?: string; endDate?: string }
): Promise<FinancialEntry[]> {
  const params: unknown[] = [teamId];
  let sql = `${SELECT} WHERE f.team_id = ?`;
  if (filters?.kind) {
    sql += ` AND f.kind = ?`;
    params.push(filters.kind);
  }
  if (filters?.startDate) {
    sql += ` AND f.entry_date >= ?`;
    params.push(filters.startDate);
  }
  if (filters?.endDate) {
    sql += ` AND f.entry_date <= ?`;
    params.push(filters.endDate);
  }
  sql += ` ORDER BY f.entry_date DESC, f.id DESC`;
  const rows = await client.select<Record<string, unknown>>(sql, params);
  return rows.map(mapFinancialEntryRow);
}

export async function getFinancialEntryById(
  client: SqlClient,
  entryId: number,
  teamId?: number
): Promise<FinancialEntry | null> {
  const params: unknown[] = [entryId];
  let sql = `${SELECT} WHERE f.id = ?`;
  if (teamId != null) {
    sql += ` AND f.team_id = ?`;
    params.push(teamId);
  }
  const row = await client.selectOne<Record<string, unknown>>(sql, params);
  return row ? mapFinancialEntryRow(row) : null;
}

export async function createFinancialEntry(
  client: SqlClient,
  data: {
    teamId: number;
    kind: FinancialKind;
    memberId?: number | null;
    amount: number;
    entryDate: string;
    category?: string | null;
    paymentMethod?: string | null;
    notes?: string | null;
    receiptCode?: string | null;
  }
): Promise<FinancialEntry> {
  await client.execute(
    `INSERT INTO financial_entries (
      team_id, kind, member_id, amount, entry_date, category,
      payment_method, notes, receipt_code, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())`,
    [
      data.teamId,
      data.kind,
      data.memberId ?? null,
      data.amount,
      data.entryDate,
      data.category ?? null,
      data.paymentMethod ?? null,
      data.notes ?? null,
      data.receiptCode ?? null,
    ]
  );
  const row = await client.selectOne<Record<string, unknown>>(
    `${SELECT} WHERE f.team_id = ? ORDER BY f.id DESC LIMIT 1`,
    [data.teamId]
  );
  if (!row) throw new Error("Failed to create financial entry");
  return mapFinancialEntryRow(row);
}

export async function updateFinancialEntry(
  client: SqlClient,
  entryId: number,
  teamId: number,
  data: Partial<{
    kind: FinancialKind;
    memberId: number | null;
    amount: number;
    entryDate: string;
    category: string | null;
    paymentMethod: string | null;
    notes: string | null;
    receiptCode: string | null;
  }>
): Promise<FinancialEntry | null> {
  const fieldMap: Record<string, unknown> = {
    kind: data.kind,
    member_id: data.memberId,
    amount: data.amount,
    entry_date: data.entryDate,
    category: data.category,
    payment_method: data.paymentMethod,
    notes: data.notes,
    receipt_code: data.receiptCode,
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [column, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      sets.push(`${column} = ?`);
      values.push(value);
    }
  }
  if (sets.length === 0) return getFinancialEntryById(client, entryId, teamId);
  sets.push("updated_at = unixepoch()");
  values.push(entryId, teamId);
  await client.execute(
    `UPDATE financial_entries SET ${sets.join(", ")} WHERE id = ? AND team_id = ?`,
    values
  );
  return getFinancialEntryById(client, entryId, teamId);
}

export async function deleteFinancialEntry(
  client: SqlClient,
  entryId: number,
  teamId: number
): Promise<boolean> {
  const existing = await getFinancialEntryById(client, entryId, teamId);
  if (!existing) return false;
  await client.execute(
    `DELETE FROM financial_entries WHERE id = ? AND team_id = ?`,
    [entryId, teamId]
  );
  return true;
}

import { mapVisitorRow } from "../mappers";
import type { SqlClient } from "../sql-client";
import type { Visitor } from "../types";

const SELECT = `SELECT v.* FROM visitors v`;

export async function listTeamVisitors(
  client: SqlClient,
  teamId: number
): Promise<Visitor[]> {
  const rows = await client.select<Record<string, unknown>>(
    `${SELECT} WHERE v.team_id = ? ORDER BY v.created_at DESC, v.name ASC`,
    [teamId]
  );
  return rows.map(mapVisitorRow);
}

export async function getVisitorById(
  client: SqlClient,
  visitorId: number,
  teamId?: number
): Promise<Visitor | null> {
  const params: unknown[] = [visitorId];
  let sql = `${SELECT} WHERE v.id = ?`;
  if (teamId != null) {
    sql += ` AND v.team_id = ?`;
    params.push(teamId);
  }
  const row = await client.selectOne<Record<string, unknown>>(sql, params);
  return row ? mapVisitorRow(row) : null;
}

export async function createVisitor(
  client: SqlClient,
  data: {
    teamId: number;
    name: string;
    phone?: string | null;
    email?: string | null;
    firstVisitAt?: number | null;
    howKnew?: string | null;
    notes?: string | null;
  }
): Promise<Visitor> {
  const firstVisitSeconds =
    data.firstVisitAt == null
      ? null
      : Math.floor(data.firstVisitAt / 1000);
  await client.execute(
    `INSERT INTO visitors (
      team_id, name, phone, email, first_visit_at, how_knew, notes,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())`,
    [
      data.teamId,
      data.name,
      data.phone ?? null,
      data.email ?? null,
      firstVisitSeconds,
      data.howKnew ?? null,
      data.notes ?? null,
    ]
  );
  const row = await client.selectOne<Record<string, unknown>>(
    `${SELECT} WHERE v.team_id = ? ORDER BY v.id DESC LIMIT 1`,
    [data.teamId]
  );
  if (!row) throw new Error("Failed to create visitor");
  return mapVisitorRow(row);
}

export async function updateVisitor(
  client: SqlClient,
  visitorId: number,
  teamId: number,
  data: Partial<{
    name: string;
    phone: string | null;
    email: string | null;
    firstVisitAt: number | null;
    howKnew: string | null;
    notes: string | null;
    convertedMemberId: number | null;
  }>
): Promise<Visitor | null> {
  const fieldMap: Record<string, unknown> = {
    name: data.name,
    phone: data.phone,
    email: data.email,
    first_visit_at:
      data.firstVisitAt === undefined
        ? undefined
        : data.firstVisitAt == null
          ? null
          : Math.floor(data.firstVisitAt / 1000),
    how_knew: data.howKnew,
    notes: data.notes,
    converted_member_id: data.convertedMemberId,
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [column, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      sets.push(`${column} = ?`);
      values.push(value);
    }
  }
  if (sets.length === 0) return getVisitorById(client, visitorId, teamId);
  sets.push("updated_at = unixepoch()");
  values.push(visitorId, teamId);
  await client.execute(
    `UPDATE visitors SET ${sets.join(", ")} WHERE id = ? AND team_id = ?`,
    values
  );
  return getVisitorById(client, visitorId, teamId);
}

export async function deleteVisitor(
  client: SqlClient,
  visitorId: number,
  teamId: number
): Promise<boolean> {
  const existing = await getVisitorById(client, visitorId, teamId);
  if (!existing) return false;
  await client.execute(`DELETE FROM visitors WHERE id = ? AND team_id = ?`, [
    visitorId,
    teamId,
  ]);
  return true;
}

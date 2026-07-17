import { mapMinistryMemberRow, mapMinistryRow } from "../mappers";
import type { SqlClient } from "../sql-client";
import type { Ministry, MinistryMember } from "../types";

const SELECT = `
  SELECT mi.*,
    s.name AS leader_name,
    (SELECT COUNT(*) FROM ministry_members mm WHERE mm.ministry_id = mi.id) AS member_count
  FROM ministries mi
  LEFT JOIN staff s ON s.id = mi.leader_staff_id
`;

export async function listTeamMinistries(
  client: SqlClient,
  teamId: number
): Promise<Ministry[]> {
  const rows = await client.select<Record<string, unknown>>(
    `${SELECT} WHERE mi.team_id = ? ORDER BY mi.name ASC`,
    [teamId]
  );
  return rows.map(mapMinistryRow);
}

export async function getMinistryById(
  client: SqlClient,
  ministryId: number,
  teamId?: number
): Promise<Ministry | null> {
  const params: unknown[] = [ministryId];
  let sql = `${SELECT} WHERE mi.id = ?`;
  if (teamId != null) {
    sql += ` AND mi.team_id = ?`;
    params.push(teamId);
  }
  const row = await client.selectOne<Record<string, unknown>>(sql, params);
  return row ? mapMinistryRow(row) : null;
}

export async function createMinistry(
  client: SqlClient,
  data: {
    teamId: number;
    name: string;
    description?: string | null;
    leaderStaffId?: number | null;
  }
): Promise<Ministry> {
  await client.execute(
    `INSERT INTO ministries (
      team_id, name, description, leader_staff_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, unixepoch(), unixepoch())`,
    [
      data.teamId,
      data.name,
      data.description ?? null,
      data.leaderStaffId ?? null,
    ]
  );
  const row = await client.selectOne<Record<string, unknown>>(
    `${SELECT} WHERE mi.team_id = ? ORDER BY mi.id DESC LIMIT 1`,
    [data.teamId]
  );
  if (!row) throw new Error("Failed to create ministry");
  return mapMinistryRow(row);
}

export async function updateMinistry(
  client: SqlClient,
  ministryId: number,
  teamId: number,
  data: Partial<{
    name: string;
    description: string | null;
    leaderStaffId: number | null;
  }>
): Promise<Ministry | null> {
  const fieldMap: Record<string, unknown> = {
    name: data.name,
    description: data.description,
    leader_staff_id: data.leaderStaffId,
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [column, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      sets.push(`${column} = ?`);
      values.push(value);
    }
  }
  if (sets.length === 0) return getMinistryById(client, ministryId, teamId);
  sets.push("updated_at = unixepoch()");
  values.push(ministryId, teamId);
  await client.execute(
    `UPDATE ministries SET ${sets.join(", ")} WHERE id = ? AND team_id = ?`,
    values
  );
  return getMinistryById(client, ministryId, teamId);
}

export async function deleteMinistry(
  client: SqlClient,
  ministryId: number,
  teamId: number
): Promise<boolean> {
  const existing = await getMinistryById(client, ministryId, teamId);
  if (!existing) return false;
  await client.execute(`DELETE FROM ministries WHERE id = ? AND team_id = ?`, [
    ministryId,
    teamId,
  ]);
  return true;
}

export async function listMinistryMembers(
  client: SqlClient,
  ministryId: number
): Promise<MinistryMember[]> {
  const rows = await client.select<Record<string, unknown>>(
    `SELECT mm.*, m.name AS member_name
     FROM ministry_members mm
     JOIN members m ON m.id = mm.member_id
     WHERE mm.ministry_id = ?
     ORDER BY m.name ASC`,
    [ministryId]
  );
  return rows.map(mapMinistryMemberRow);
}

export async function addMinistryMember(
  client: SqlClient,
  data: { ministryId: number; memberId: number; role?: string }
): Promise<MinistryMember> {
  await client.execute(
    `INSERT INTO ministry_members (ministry_id, member_id, role, created_at, updated_at)
     VALUES (?, ?, ?, unixepoch(), unixepoch())
     ON CONFLICT(ministry_id, member_id) DO UPDATE SET
       role = excluded.role,
       updated_at = unixepoch()`,
    [data.ministryId, data.memberId, data.role ?? "member"]
  );
  const row = await client.selectOne<Record<string, unknown>>(
    `SELECT mm.*, m.name AS member_name
     FROM ministry_members mm
     JOIN members m ON m.id = mm.member_id
     WHERE mm.ministry_id = ? AND mm.member_id = ?`,
    [data.ministryId, data.memberId]
  );
  if (!row) throw new Error("Failed to add ministry member");
  return mapMinistryMemberRow(row);
}

export async function removeMinistryMember(
  client: SqlClient,
  ministryId: number,
  memberId: number
): Promise<boolean> {
  await client.execute(
    `DELETE FROM ministry_members WHERE ministry_id = ? AND member_id = ?`,
    [ministryId, memberId]
  );
  return true;
}

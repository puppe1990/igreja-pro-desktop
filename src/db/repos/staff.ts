import { mapStaffRow } from "../mappers";
import type { SqlClient } from "../sql-client";
import type { StaffMember, StaffRole } from "../types";

const STAFF_SELECT = `SELECT * FROM staff`;

export async function listTeamStaff(
  client: SqlClient,
  teamId: number
): Promise<StaffMember[]> {
  const rows = await client.select<Record<string, unknown>>(
    `${STAFF_SELECT} WHERE team_id = ? ORDER BY name ASC`,
    [teamId]
  );
  return rows.map(mapStaffRow);
}

export async function getStaffById(
  client: SqlClient,
  staffId: number,
  teamId?: number
): Promise<StaffMember | null> {
  const params: unknown[] = [staffId];
  let sql = `${STAFF_SELECT} WHERE id = ?`;
  if (teamId != null) {
    sql += ` AND team_id = ?`;
    params.push(teamId);
  }
  const row = await client.selectOne<Record<string, unknown>>(sql, params);
  return row ? mapStaffRow(row) : null;
}

export async function createStaff(
  client: SqlClient,
  data: {
    teamId: number;
    name: string;
    role?: StaffRole;
    phone?: string | null;
    commissionPercent?: number;
    active?: boolean;
    notes?: string | null;
  }
): Promise<StaffMember> {
  await client.execute(
    `INSERT INTO staff (
      team_id, name, role, phone, commission_percent, active, notes,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())`,
    [
      data.teamId,
      data.name.trim(),
      data.role ?? "secretary",
      data.phone ?? null,
      data.commissionPercent ?? 0,
      data.active === false ? 0 : 1,
      data.notes ?? null,
    ]
  );
  const row = await client.selectOne<Record<string, unknown>>(
    `${STAFF_SELECT} WHERE team_id = ? ORDER BY id DESC LIMIT 1`,
    [data.teamId]
  );
  if (!row) throw new Error("Failed to create staff");
  return mapStaffRow(row);
}

export async function updateStaff(
  client: SqlClient,
  staffId: number,
  teamId: number,
  data: Partial<{
    name: string;
    role: StaffRole;
    phone: string | null;
    commissionPercent: number;
    active: boolean;
    notes: string | null;
  }>
): Promise<StaffMember | null> {
  const fieldMap: Record<string, unknown> = {
    name: data.name === undefined ? undefined : data.name.trim(),
    role: data.role,
    phone: data.phone,
    commission_percent: data.commissionPercent,
    active: data.active === undefined ? undefined : data.active ? 1 : 0,
    notes: data.notes,
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [column, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      sets.push(`${column} = ?`);
      values.push(value);
    }
  }
  if (sets.length === 0) return getStaffById(client, staffId, teamId);
  sets.push("updated_at = unixepoch()");
  values.push(staffId, teamId);
  await client.execute(
    `UPDATE staff SET ${sets.join(", ")} WHERE id = ? AND team_id = ?`,
    values
  );
  return getStaffById(client, staffId, teamId);
}

export async function deleteStaff(
  client: SqlClient,
  staffId: number,
  teamId: number
): Promise<boolean> {
  const existing = await getStaffById(client, staffId, teamId);
  if (!existing) return false;
  await client.execute(`DELETE FROM staff WHERE id = ? AND team_id = ?`, [
    staffId,
    teamId,
  ]);
  return true;
}

import { mapMemberRow } from "../mappers";
import type { SqlClient } from "../sql-client";
import type { Member, MemberStatus } from "../types";

const SELECT = `SELECT m.* FROM members m`;

export async function listTeamMembers(
  client: SqlClient,
  teamId: number
): Promise<Member[]> {
  const rows = await client.select<Record<string, unknown>>(
    `${SELECT} WHERE m.team_id = ? ORDER BY m.name ASC`,
    [teamId]
  );
  return rows.map(mapMemberRow);
}

export async function getMemberById(
  client: SqlClient,
  memberId: number,
  teamId?: number
): Promise<Member | null> {
  const params: unknown[] = [memberId];
  let sql = `${SELECT} WHERE m.id = ?`;
  if (teamId != null) {
    sql += ` AND m.team_id = ?`;
    params.push(teamId);
  }
  const row = await client.selectOne<Record<string, unknown>>(sql, params);
  return row ? mapMemberRow(row) : null;
}

export async function createMember(
  client: SqlClient,
  data: {
    teamId: number;
    name: string;
    phone?: string | null;
    email?: string | null;
    document?: string | null;
    memberCode?: string | null;
    status?: MemberStatus;
    birthDate?: string | null;
    baptismDate?: string | null;
    membershipDate?: string | null;
    address?: string | null;
    notes?: string | null;
  }
): Promise<Member> {
  await client.execute(
    `INSERT INTO members (
      team_id, name, phone, email, document, member_code, status,
      birth_date, baptism_date, membership_date, address, notes,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())`,
    [
      data.teamId,
      data.name,
      data.phone ?? null,
      data.email ?? null,
      data.document ?? null,
      data.memberCode ?? null,
      data.status ?? "active",
      data.birthDate ?? null,
      data.baptismDate ?? null,
      data.membershipDate ?? null,
      data.address ?? null,
      data.notes ?? null,
    ]
  );
  const row = await client.selectOne<Record<string, unknown>>(
    `${SELECT} WHERE m.team_id = ? ORDER BY m.id DESC LIMIT 1`,
    [data.teamId]
  );
  if (!row) throw new Error("Failed to create member");
  return mapMemberRow(row);
}

export async function updateMember(
  client: SqlClient,
  memberId: number,
  teamId: number,
  data: Partial<{
    name: string;
    phone: string | null;
    email: string | null;
    document: string | null;
    memberCode: string | null;
    status: MemberStatus;
    birthDate: string | null;
    baptismDate: string | null;
    membershipDate: string | null;
    address: string | null;
    notes: string | null;
  }>
): Promise<Member | null> {
  const fieldMap: Record<string, unknown> = {
    name: data.name,
    phone: data.phone,
    email: data.email,
    document: data.document,
    member_code: data.memberCode,
    status: data.status,
    birth_date: data.birthDate,
    baptism_date: data.baptismDate,
    membership_date: data.membershipDate,
    address: data.address,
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
  if (sets.length === 0) return getMemberById(client, memberId, teamId);
  sets.push("updated_at = unixepoch()");
  values.push(memberId, teamId);
  await client.execute(
    `UPDATE members SET ${sets.join(", ")} WHERE id = ? AND team_id = ?`,
    values
  );
  return getMemberById(client, memberId, teamId);
}

export async function deleteMember(
  client: SqlClient,
  memberId: number,
  teamId: number
): Promise<boolean> {
  const existing = await getMemberById(client, memberId, teamId);
  if (!existing) return false;
  await client.execute(`DELETE FROM members WHERE id = ? AND team_id = ?`, [
    memberId,
    teamId,
  ]);
  return true;
}

export async function listBirthdaysInMonth(
  client: SqlClient,
  teamId: number,
  month: number
): Promise<Member[]> {
  const monthPad = String(month).padStart(2, "0");
  const rows = await client.select<Record<string, unknown>>(
    `${SELECT}
     WHERE m.team_id = ?
       AND m.birth_date IS NOT NULL
       AND substr(m.birth_date, 6, 2) = ?
     ORDER BY substr(m.birth_date, 9, 2) ASC, m.name ASC`,
    [teamId, monthPad]
  );
  return rows.map(mapMemberRow);
}

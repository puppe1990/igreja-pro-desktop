import { mapTeamRow } from "../mappers";
import type { SqlClient } from "../sql-client";
import type { Team } from "../types";

const TEAM_SELECT = `
  SELECT
    t.*,
    (SELECT COUNT(*) FROM members m WHERE m.team_id = t.id) AS member_count,
    (SELECT COUNT(*) FROM events e WHERE e.team_id = t.id) AS event_count
  FROM teams t
`;

export async function listTeams(client: SqlClient): Promise<Team[]> {
  const rows = await client.select<Record<string, unknown>>(
    `${TEAM_SELECT} ORDER BY t.created_at DESC`
  );
  return rows.map(mapTeamRow);
}

export async function getTeamById(
  client: SqlClient,
  teamId: number
): Promise<Team | null> {
  const row = await client.selectOne<Record<string, unknown>>(
    `${TEAM_SELECT} WHERE t.id = ?`,
    [teamId]
  );
  return row ? mapTeamRow(row) : null;
}

export async function createTeam(
  client: SqlClient,
  data: { name: string; notes?: string | null }
): Promise<Team> {
  await client.execute(
    `INSERT INTO teams (name, notes, created_at, updated_at) VALUES (?, ?, unixepoch(), unixepoch())`,
    [data.name, data.notes ?? null]
  );
  const row = await client.selectOne<{ id: number }>(
    `SELECT id FROM teams WHERE name = ? ORDER BY id DESC LIMIT 1`,
    [data.name]
  );
  if (!row) throw new Error("Failed to create team");
  const team = await getTeamById(client, row.id);
  if (!team) throw new Error("Failed to load created team");
  return team;
}

export async function updateTeam(
  client: SqlClient,
  teamId: number,
  data: {
    name?: string;
    notes?: string | null;
    labelCompanyInfo?: string | null;
    labelLogoUrl?: string | null;
  }
): Promise<Team | null> {
  const fields: string[] = [];
  const params: unknown[] = [];

  if (data.name !== undefined) {
    fields.push("name = ?");
    params.push(data.name);
  }
  if (data.notes !== undefined) {
    fields.push("notes = ?");
    params.push(data.notes);
  }
  if (data.labelCompanyInfo !== undefined) {
    fields.push("label_company_info = ?");
    params.push(data.labelCompanyInfo);
  }
  if (data.labelLogoUrl !== undefined) {
    fields.push("label_logo_url = ?");
    params.push(data.labelLogoUrl);
  }

  if (fields.length === 0) return getTeamById(client, teamId);

  fields.push("updated_at = unixepoch()");
  params.push(teamId);

  await client.execute(
    `UPDATE teams SET ${fields.join(", ")} WHERE id = ?`,
    params
  );
  return getTeamById(client, teamId);
}

export async function deleteTeam(
  client: SqlClient,
  teamId: number
): Promise<boolean> {
  await client.execute(`DELETE FROM teams WHERE id = ?`, [teamId]);
  const row = await client.selectOne<{ id: number }>(
    `SELECT id FROM teams WHERE id = ?`,
    [teamId]
  );
  return row == null;
}

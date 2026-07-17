import { mapAssetRow } from "../mappers";
import type { SqlClient } from "../sql-client";
import type { ChurchAsset } from "../types";

const SELECT = `SELECT a.* FROM assets a`;

export async function listTeamAssets(
  client: SqlClient,
  teamId: number
): Promise<ChurchAsset[]> {
  const rows = await client.select<Record<string, unknown>>(
    `${SELECT} WHERE a.team_id = ? ORDER BY a.name ASC`,
    [teamId]
  );
  return rows.map(mapAssetRow);
}

export async function getAssetById(
  client: SqlClient,
  assetId: number,
  teamId?: number
): Promise<ChurchAsset | null> {
  const params: unknown[] = [assetId];
  let sql = `${SELECT} WHERE a.id = ?`;
  if (teamId != null) {
    sql += ` AND a.team_id = ?`;
    params.push(teamId);
  }
  const row = await client.selectOne<Record<string, unknown>>(sql, params);
  return row ? mapAssetRow(row) : null;
}

export async function createAsset(
  client: SqlClient,
  data: {
    teamId: number;
    name: string;
    category?: string | null;
    acquisitionDate?: string | null;
    value?: number;
    locationLabel?: string | null;
    conditionLabel?: string | null;
    notes?: string | null;
    photoData?: string | null;
  }
): Promise<ChurchAsset> {
  await client.execute(
    `INSERT INTO assets (
      team_id, name, category, acquisition_date, value, location_label,
      condition_label, notes, photo_data, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())`,
    [
      data.teamId,
      data.name,
      data.category ?? null,
      data.acquisitionDate ?? null,
      data.value ?? 0,
      data.locationLabel ?? null,
      data.conditionLabel ?? null,
      data.notes ?? null,
      data.photoData ?? null,
    ]
  );
  const row = await client.selectOne<Record<string, unknown>>(
    `${SELECT} WHERE a.team_id = ? ORDER BY a.id DESC LIMIT 1`,
    [data.teamId]
  );
  if (!row) throw new Error("Failed to create asset");
  return mapAssetRow(row);
}

export async function updateAsset(
  client: SqlClient,
  assetId: number,
  teamId: number,
  data: Partial<{
    name: string;
    category: string | null;
    acquisitionDate: string | null;
    value: number;
    locationLabel: string | null;
    conditionLabel: string | null;
    notes: string | null;
    photoData: string | null;
  }>
): Promise<ChurchAsset | null> {
  const fieldMap: Record<string, unknown> = {
    name: data.name,
    category: data.category,
    acquisition_date: data.acquisitionDate,
    value: data.value,
    location_label: data.locationLabel,
    condition_label: data.conditionLabel,
    notes: data.notes,
    photo_data: data.photoData,
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [column, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      sets.push(`${column} = ?`);
      values.push(value);
    }
  }
  if (sets.length === 0) return getAssetById(client, assetId, teamId);
  sets.push("updated_at = unixepoch()");
  values.push(assetId, teamId);
  await client.execute(
    `UPDATE assets SET ${sets.join(", ")} WHERE id = ? AND team_id = ?`,
    values
  );
  return getAssetById(client, assetId, teamId);
}

export async function deleteAsset(
  client: SqlClient,
  assetId: number,
  teamId: number
): Promise<boolean> {
  const existing = await getAssetById(client, assetId, teamId);
  if (!existing) return false;
  await client.execute(`DELETE FROM assets WHERE id = ? AND team_id = ?`, [
    assetId,
    teamId,
  ]);
  return true;
}

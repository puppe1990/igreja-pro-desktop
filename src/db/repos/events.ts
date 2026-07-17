import { mapEventRow } from "../mappers";
import type { SqlClient } from "../sql-client";
import type { ChurchEvent, EventStatus } from "../types";

const SELECT = `
  SELECT e.*, mi.name AS ministry_name
  FROM events e
  LEFT JOIN ministries mi ON mi.id = e.ministry_id
`;

export async function listTeamEvents(
  client: SqlClient,
  teamId: number
): Promise<ChurchEvent[]> {
  const rows = await client.select<Record<string, unknown>>(
    `${SELECT} WHERE e.team_id = ? ORDER BY e.starts_at ASC`,
    [teamId]
  );
  return rows.map(mapEventRow);
}

export async function getEventById(
  client: SqlClient,
  eventId: number,
  teamId?: number
): Promise<ChurchEvent | null> {
  const params: unknown[] = [eventId];
  let sql = `${SELECT} WHERE e.id = ?`;
  if (teamId != null) {
    sql += ` AND e.team_id = ?`;
    params.push(teamId);
  }
  const row = await client.selectOne<Record<string, unknown>>(sql, params);
  return row ? mapEventRow(row) : null;
}

export async function createEvent(
  client: SqlClient,
  data: {
    teamId: number;
    title: string;
    startsAt: number;
    endsAt?: number | null;
    eventType?: string | null;
    ministryId?: number | null;
    locationLabel?: string | null;
    notes?: string | null;
    status?: EventStatus;
  }
): Promise<ChurchEvent> {
  await client.execute(
    `INSERT INTO events (
      team_id, title, starts_at, ends_at, event_type, ministry_id,
      location_label, notes, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())`,
    [
      data.teamId,
      data.title,
      Math.floor(data.startsAt / 1000),
      data.endsAt == null ? null : Math.floor(data.endsAt / 1000),
      data.eventType ?? null,
      data.ministryId ?? null,
      data.locationLabel ?? null,
      data.notes ?? null,
      data.status ?? "scheduled",
    ]
  );
  const row = await client.selectOne<Record<string, unknown>>(
    `${SELECT} WHERE e.team_id = ? ORDER BY e.id DESC LIMIT 1`,
    [data.teamId]
  );
  if (!row) throw new Error("Failed to create event");
  return mapEventRow(row);
}

export async function updateEvent(
  client: SqlClient,
  eventId: number,
  teamId: number,
  data: Partial<{
    title: string;
    startsAt: number;
    endsAt: number | null;
    eventType: string | null;
    ministryId: number | null;
    locationLabel: string | null;
    notes: string | null;
    status: EventStatus;
  }>
): Promise<ChurchEvent | null> {
  const fieldMap: Record<string, unknown> = {
    title: data.title,
    starts_at:
      data.startsAt === undefined
        ? undefined
        : Math.floor(data.startsAt / 1000),
    ends_at:
      data.endsAt === undefined
        ? undefined
        : data.endsAt == null
          ? null
          : Math.floor(data.endsAt / 1000),
    event_type: data.eventType,
    ministry_id: data.ministryId,
    location_label: data.locationLabel,
    notes: data.notes,
    status: data.status,
  };
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [column, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      sets.push(`${column} = ?`);
      values.push(value);
    }
  }
  if (sets.length === 0) return getEventById(client, eventId, teamId);
  sets.push("updated_at = unixepoch()");
  values.push(eventId, teamId);
  await client.execute(
    `UPDATE events SET ${sets.join(", ")} WHERE id = ? AND team_id = ?`,
    values
  );
  return getEventById(client, eventId, teamId);
}

export async function deleteEvent(
  client: SqlClient,
  eventId: number,
  teamId: number
): Promise<boolean> {
  const existing = await getEventById(client, eventId, teamId);
  if (!existing) return false;
  await client.execute(`DELETE FROM events WHERE id = ? AND team_id = ?`, [
    eventId,
    teamId,
  ]);
  return true;
}

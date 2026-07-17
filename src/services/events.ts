import * as eventsRepo from "../db/repos/events";
import * as teamsRepo from "../db/repos/teams";
import type { SqlClient } from "../db/sql-client";
import type { EventStatus } from "../db/types";
import { internalError, notFoundError, validationError } from "./errors";
import type { EventDto, ServiceResult } from "./types";

export async function listTeamEvents(
  client: SqlClient,
  teamId: number
): Promise<ServiceResult<{ events: EventDto[] }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const events = await eventsRepo.listTeamEvents(client, teamId);
    return { ok: true, data: { events } };
  } catch {
    return { ok: false, error: internalError("Falha ao listar agenda") };
  }
}

export async function createTeamEvent(
  client: SqlClient,
  teamId: number,
  payload: {
    title?: string;
    startsAt?: number;
    endsAt?: number | null;
    eventType?: string | null;
    ministryId?: number | null;
    locationLabel?: string | null;
    notes?: string | null;
    status?: EventStatus;
  }
): Promise<ServiceResult<{ event: EventDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  const title = payload.title?.trim();
  if (!title)
    return {
      ok: false,
      error: validationError("Título do evento é obrigatório"),
    };
  if (!payload.startsAt) {
    return {
      ok: false,
      error: validationError("Data/hora de início é obrigatória"),
    };
  }
  try {
    const event = await eventsRepo.createEvent(client, {
      teamId,
      title,
      startsAt: payload.startsAt,
      endsAt: payload.endsAt,
      eventType: payload.eventType,
      ministryId: payload.ministryId,
      locationLabel: payload.locationLabel,
      notes: payload.notes,
      status: payload.status,
    });
    return { ok: true, data: { event } };
  } catch {
    return { ok: false, error: internalError("Falha ao criar evento") };
  }
}

export async function updateTeamEvent(
  client: SqlClient,
  teamId: number,
  eventId: number,
  payload: Partial<{
    title: string;
    startsAt: number;
    endsAt: number | null;
    eventType: string | null;
    ministryId: number | null;
    locationLabel: string | null;
    notes: string | null;
    status: EventStatus;
  }>
): Promise<ServiceResult<{ event: EventDto }>> {
  if (payload.title !== undefined && !payload.title.trim()) {
    return {
      ok: false,
      error: validationError("Título do evento é obrigatório"),
    };
  }
  try {
    const event = await eventsRepo.updateEvent(client, eventId, teamId, {
      ...payload,
      title: payload.title?.trim(),
    });
    if (!event)
      return { ok: false, error: notFoundError("Evento não encontrado") };
    return { ok: true, data: { event } };
  } catch {
    return { ok: false, error: internalError("Falha ao atualizar evento") };
  }
}

export async function deleteTeamEvent(
  client: SqlClient,
  teamId: number,
  eventId: number
): Promise<ServiceResult<null>> {
  try {
    const ok = await eventsRepo.deleteEvent(client, eventId, teamId);
    if (!ok)
      return { ok: false, error: notFoundError("Evento não encontrado") };
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: internalError("Falha ao excluir evento") };
  }
}

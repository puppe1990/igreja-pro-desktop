import * as membersRepo from "../db/repos/members";
import * as teamsRepo from "../db/repos/teams";
import * as visitorsRepo from "../db/repos/visitors";
import type { SqlClient } from "../db/sql-client";
import { internalError, notFoundError, validationError } from "./errors";
import type { MemberDto, ServiceResult, VisitorDto } from "./types";

export async function listTeamVisitors(
  client: SqlClient,
  teamId: number
): Promise<ServiceResult<{ visitors: VisitorDto[] }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const visitors = await visitorsRepo.listTeamVisitors(client, teamId);
    return { ok: true, data: { visitors } };
  } catch {
    return { ok: false, error: internalError("Falha ao listar visitantes") };
  }
}

export async function createTeamVisitor(
  client: SqlClient,
  teamId: number,
  payload: {
    name?: string;
    phone?: string | null;
    email?: string | null;
    firstVisitAt?: number | null;
    howKnew?: string | null;
    notes?: string | null;
  }
): Promise<ServiceResult<{ visitor: VisitorDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  const name = payload.name?.trim();
  if (!name)
    return {
      ok: false,
      error: validationError("Nome do visitante é obrigatório"),
    };
  try {
    const visitor = await visitorsRepo.createVisitor(client, {
      teamId,
      name,
      phone: payload.phone,
      email: payload.email,
      firstVisitAt: payload.firstVisitAt ?? Date.now(),
      howKnew: payload.howKnew,
      notes: payload.notes,
    });
    return { ok: true, data: { visitor } };
  } catch {
    return { ok: false, error: internalError("Falha ao criar visitante") };
  }
}

export async function updateTeamVisitor(
  client: SqlClient,
  teamId: number,
  visitorId: number,
  payload: Partial<{
    name: string;
    phone: string | null;
    email: string | null;
    firstVisitAt: number | null;
    howKnew: string | null;
    notes: string | null;
  }>
): Promise<ServiceResult<{ visitor: VisitorDto }>> {
  if (payload.name !== undefined && !payload.name.trim()) {
    return {
      ok: false,
      error: validationError("Nome do visitante é obrigatório"),
    };
  }
  try {
    const visitor = await visitorsRepo.updateVisitor(
      client,
      visitorId,
      teamId,
      {
        ...payload,
        name: payload.name?.trim(),
      }
    );
    if (!visitor)
      return { ok: false, error: notFoundError("Visitante não encontrado") };
    return { ok: true, data: { visitor } };
  } catch {
    return { ok: false, error: internalError("Falha ao atualizar visitante") };
  }
}

export async function deleteTeamVisitor(
  client: SqlClient,
  teamId: number,
  visitorId: number
): Promise<ServiceResult<null>> {
  try {
    const ok = await visitorsRepo.deleteVisitor(client, visitorId, teamId);
    if (!ok)
      return { ok: false, error: notFoundError("Visitante não encontrado") };
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: internalError("Falha ao excluir visitante") };
  }
}

export async function convertVisitorToMember(
  client: SqlClient,
  teamId: number,
  visitorId: number
): Promise<ServiceResult<{ member: MemberDto; visitor: VisitorDto }>> {
  const visitor = await visitorsRepo.getVisitorById(client, visitorId, teamId);
  if (!visitor)
    return { ok: false, error: notFoundError("Visitante não encontrado") };
  if (visitor.convertedMemberId) {
    return {
      ok: false,
      error: validationError("Visitante já convertido em membro"),
    };
  }
  try {
    const member = await membersRepo.createMember(client, {
      teamId,
      name: visitor.name,
      phone: visitor.phone,
      email: visitor.email,
      notes: visitor.notes,
      membershipDate: new Date().toISOString().slice(0, 10),
      status: "active",
    });
    const updated = await visitorsRepo.updateVisitor(
      client,
      visitorId,
      teamId,
      {
        convertedMemberId: member.id,
      }
    );
    if (!updated)
      return { ok: false, error: notFoundError("Visitante não encontrado") };
    return { ok: true, data: { member, visitor: updated } };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao converter visitante em membro"),
    };
  }
}

import * as ministriesRepo from "../db/repos/ministries";
import * as teamsRepo from "../db/repos/teams";
import type { SqlClient } from "../db/sql-client";
import { internalError, notFoundError, validationError } from "./errors";
import type { MinistryDto, MinistryMemberDto, ServiceResult } from "./types";

export async function listTeamMinistries(
  client: SqlClient,
  teamId: number
): Promise<ServiceResult<{ ministries: MinistryDto[] }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const ministries = await ministriesRepo.listTeamMinistries(client, teamId);
    return { ok: true, data: { ministries } };
  } catch {
    return { ok: false, error: internalError("Falha ao listar ministérios") };
  }
}

export async function createTeamMinistry(
  client: SqlClient,
  teamId: number,
  payload: {
    name?: string;
    description?: string | null;
    leaderStaffId?: number | null;
  }
): Promise<ServiceResult<{ ministry: MinistryDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  const name = payload.name?.trim();
  if (!name)
    return {
      ok: false,
      error: validationError("Nome do ministério é obrigatório"),
    };
  try {
    const ministry = await ministriesRepo.createMinistry(client, {
      teamId,
      name,
      description: payload.description,
      leaderStaffId: payload.leaderStaffId,
    });
    return { ok: true, data: { ministry } };
  } catch {
    return { ok: false, error: internalError("Falha ao criar ministério") };
  }
}

export async function updateTeamMinistry(
  client: SqlClient,
  teamId: number,
  ministryId: number,
  payload: Partial<{
    name: string;
    description: string | null;
    leaderStaffId: number | null;
  }>
): Promise<ServiceResult<{ ministry: MinistryDto }>> {
  if (payload.name !== undefined && !payload.name.trim()) {
    return {
      ok: false,
      error: validationError("Nome do ministério é obrigatório"),
    };
  }
  try {
    const ministry = await ministriesRepo.updateMinistry(
      client,
      ministryId,
      teamId,
      {
        ...payload,
        name: payload.name?.trim(),
      }
    );
    if (!ministry)
      return { ok: false, error: notFoundError("Ministério não encontrado") };
    return { ok: true, data: { ministry } };
  } catch {
    return { ok: false, error: internalError("Falha ao atualizar ministério") };
  }
}

export async function deleteTeamMinistry(
  client: SqlClient,
  teamId: number,
  ministryId: number
): Promise<ServiceResult<null>> {
  try {
    const ok = await ministriesRepo.deleteMinistry(client, ministryId, teamId);
    if (!ok)
      return { ok: false, error: notFoundError("Ministério não encontrado") };
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: internalError("Falha ao excluir ministério") };
  }
}

export async function listTeamMinistryMembers(
  client: SqlClient,
  teamId: number,
  ministryId: number
): Promise<ServiceResult<{ members: MinistryMemberDto[] }>> {
  const ministry = await ministriesRepo.getMinistryById(
    client,
    ministryId,
    teamId
  );
  if (!ministry)
    return { ok: false, error: notFoundError("Ministério não encontrado") };
  try {
    const members = await ministriesRepo.listMinistryMembers(
      client,
      ministryId
    );
    return { ok: true, data: { members } };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao listar membros do ministério"),
    };
  }
}

export async function addTeamMinistryMember(
  client: SqlClient,
  teamId: number,
  ministryId: number,
  payload: { memberId?: number; role?: string }
): Promise<ServiceResult<{ member: MinistryMemberDto }>> {
  const ministry = await ministriesRepo.getMinistryById(
    client,
    ministryId,
    teamId
  );
  if (!ministry)
    return { ok: false, error: notFoundError("Ministério não encontrado") };
  if (!payload.memberId) {
    return { ok: false, error: validationError("Membro é obrigatório") };
  }
  try {
    const member = await ministriesRepo.addMinistryMember(client, {
      ministryId,
      memberId: payload.memberId,
      role: payload.role,
    });
    return { ok: true, data: { member } };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao vincular membro ao ministério"),
    };
  }
}

export async function removeTeamMinistryMember(
  client: SqlClient,
  teamId: number,
  ministryId: number,
  memberId: number
): Promise<ServiceResult<null>> {
  const ministry = await ministriesRepo.getMinistryById(
    client,
    ministryId,
    teamId
  );
  if (!ministry)
    return { ok: false, error: notFoundError("Ministério não encontrado") };
  try {
    await ministriesRepo.removeMinistryMember(client, ministryId, memberId);
    return { ok: true, data: null };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao remover membro do ministério"),
    };
  }
}

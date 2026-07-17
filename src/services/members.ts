import * as membersRepo from "../db/repos/members";
import * as teamsRepo from "../db/repos/teams";
import type { SqlClient } from "../db/sql-client";
import type { MemberStatus } from "../db/types";
import { internalError, notFoundError, validationError } from "./errors";
import type { MemberDto, ServiceResult } from "./types";

export async function listTeamMembers(
  client: SqlClient,
  teamId: number
): Promise<ServiceResult<{ members: MemberDto[] }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const members = await membersRepo.listTeamMembers(client, teamId);
    return { ok: true, data: { members } };
  } catch {
    return { ok: false, error: internalError("Falha ao listar membros") };
  }
}

export async function createTeamMember(
  client: SqlClient,
  teamId: number,
  payload: {
    name?: string;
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
): Promise<ServiceResult<{ member: MemberDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  const name = payload.name?.trim();
  if (!name)
    return {
      ok: false,
      error: validationError("Nome do membro é obrigatório"),
    };
  try {
    const member = await membersRepo.createMember(client, {
      teamId,
      name,
      phone: payload.phone,
      email: payload.email,
      document: payload.document,
      memberCode: payload.memberCode,
      status: payload.status,
      birthDate: payload.birthDate,
      baptismDate: payload.baptismDate,
      membershipDate: payload.membershipDate,
      address: payload.address,
      notes: payload.notes,
    });
    return { ok: true, data: { member } };
  } catch {
    return { ok: false, error: internalError("Falha ao criar membro") };
  }
}

export async function updateTeamMember(
  client: SqlClient,
  teamId: number,
  memberId: number,
  payload: Partial<{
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
): Promise<ServiceResult<{ member: MemberDto }>> {
  if (payload.name !== undefined && !payload.name.trim()) {
    return {
      ok: false,
      error: validationError("Nome do membro é obrigatório"),
    };
  }
  try {
    const member = await membersRepo.updateMember(client, memberId, teamId, {
      ...payload,
      name: payload.name?.trim(),
    });
    if (!member)
      return { ok: false, error: notFoundError("Membro não encontrado") };
    return { ok: true, data: { member } };
  } catch {
    return { ok: false, error: internalError("Falha ao atualizar membro") };
  }
}

export async function deleteTeamMember(
  client: SqlClient,
  teamId: number,
  memberId: number
): Promise<ServiceResult<null>> {
  try {
    const ok = await membersRepo.deleteMember(client, memberId, teamId);
    if (!ok)
      return { ok: false, error: notFoundError("Membro não encontrado") };
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: internalError("Falha ao excluir membro") };
  }
}

export async function listTeamBirthdays(
  client: SqlClient,
  teamId: number,
  month: number
): Promise<ServiceResult<{ members: MemberDto[] }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const members = await membersRepo.listBirthdaysInMonth(
      client,
      teamId,
      month
    );
    return { ok: true, data: { members } };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao listar aniversariantes"),
    };
  }
}

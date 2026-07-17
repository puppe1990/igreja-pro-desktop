import * as financialRepo from "../db/repos/financial-entries";
import * as teamsRepo from "../db/repos/teams";
import type { SqlClient } from "../db/sql-client";
import type { FinancialKind } from "../db/types";
import { internalError, notFoundError, validationError } from "./errors";
import type { FinancialEntryDto, ServiceResult } from "./types";

const VALID_KINDS: FinancialKind[] = [
  "tithe",
  "offering",
  "donation",
  "expense",
];

export async function listTeamFinancialEntries(
  client: SqlClient,
  teamId: number,
  filters?: { kind?: FinancialKind; startDate?: string; endDate?: string }
): Promise<ServiceResult<{ entries: FinancialEntryDto[] }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const entries = await financialRepo.listTeamFinancialEntries(
      client,
      teamId,
      filters
    );
    return { ok: true, data: { entries } };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao listar lançamentos financeiros"),
    };
  }
}

export async function createTeamFinancialEntry(
  client: SqlClient,
  teamId: number,
  payload: {
    kind?: FinancialKind;
    memberId?: number | null;
    amount?: number;
    entryDate?: string;
    category?: string | null;
    paymentMethod?: string | null;
    notes?: string | null;
    receiptCode?: string | null;
  }
): Promise<ServiceResult<{ entry: FinancialEntryDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  if (!payload.kind || !VALID_KINDS.includes(payload.kind)) {
    return {
      ok: false,
      error: validationError("Tipo de lançamento inválido"),
    };
  }
  const amount = Number(payload.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      ok: false,
      error: validationError("Valor deve ser maior que zero"),
    };
  }
  const entryDate = payload.entryDate?.trim();
  if (!entryDate) {
    return { ok: false, error: validationError("Data é obrigatória") };
  }
  try {
    const entry = await financialRepo.createFinancialEntry(client, {
      teamId,
      kind: payload.kind,
      memberId: payload.memberId,
      amount,
      entryDate,
      category: payload.category,
      paymentMethod: payload.paymentMethod,
      notes: payload.notes,
      receiptCode: payload.receiptCode,
    });
    return { ok: true, data: { entry } };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao criar lançamento financeiro"),
    };
  }
}

export async function updateTeamFinancialEntry(
  client: SqlClient,
  teamId: number,
  entryId: number,
  payload: Partial<{
    kind: FinancialKind;
    memberId: number | null;
    amount: number;
    entryDate: string;
    category: string | null;
    paymentMethod: string | null;
    notes: string | null;
    receiptCode: string | null;
  }>
): Promise<ServiceResult<{ entry: FinancialEntryDto }>> {
  if (payload.kind !== undefined && !VALID_KINDS.includes(payload.kind)) {
    return {
      ok: false,
      error: validationError("Tipo de lançamento inválido"),
    };
  }
  if (payload.amount !== undefined) {
    const amount = Number(payload.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return {
        ok: false,
        error: validationError("Valor deve ser maior que zero"),
      };
    }
  }
  try {
    const entry = await financialRepo.updateFinancialEntry(
      client,
      entryId,
      teamId,
      payload
    );
    if (!entry)
      return {
        ok: false,
        error: notFoundError("Lançamento não encontrado"),
      };
    return { ok: true, data: { entry } };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao atualizar lançamento"),
    };
  }
}

export async function deleteTeamFinancialEntry(
  client: SqlClient,
  teamId: number,
  entryId: number
): Promise<ServiceResult<null>> {
  try {
    const ok = await financialRepo.deleteFinancialEntry(
      client,
      entryId,
      teamId
    );
    if (!ok)
      return {
        ok: false,
        error: notFoundError("Lançamento não encontrado"),
      };
    return { ok: true, data: null };
  } catch {
    return {
      ok: false,
      error: internalError("Falha ao excluir lançamento"),
    };
  }
}

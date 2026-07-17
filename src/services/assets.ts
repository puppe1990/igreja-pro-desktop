import * as assetsRepo from "../db/repos/assets";
import * as teamsRepo from "../db/repos/teams";
import type { SqlClient } from "../db/sql-client";
import { internalError, notFoundError, validationError } from "./errors";
import type { AssetDto, ServiceResult } from "./types";

export async function listTeamAssets(
  client: SqlClient,
  teamId: number
): Promise<ServiceResult<{ assets: AssetDto[] }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const assets = await assetsRepo.listTeamAssets(client, teamId);
    return { ok: true, data: { assets } };
  } catch {
    return { ok: false, error: internalError("Falha ao listar patrimônio") };
  }
}

export async function createTeamAsset(
  client: SqlClient,
  teamId: number,
  payload: {
    name?: string;
    category?: string | null;
    acquisitionDate?: string | null;
    value?: number;
    locationLabel?: string | null;
    conditionLabel?: string | null;
    notes?: string | null;
    photoData?: string | null;
  }
): Promise<ServiceResult<{ asset: AssetDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team)
    return { ok: false, error: notFoundError("Igreja não encontrada") };
  const name = payload.name?.trim();
  if (!name)
    return {
      ok: false,
      error: validationError("Nome do bem é obrigatório"),
    };
  try {
    const asset = await assetsRepo.createAsset(client, {
      teamId,
      name,
      category: payload.category,
      acquisitionDate: payload.acquisitionDate,
      value: payload.value,
      locationLabel: payload.locationLabel,
      conditionLabel: payload.conditionLabel,
      notes: payload.notes,
      photoData: payload.photoData,
    });
    return { ok: true, data: { asset } };
  } catch {
    return { ok: false, error: internalError("Falha ao criar patrimônio") };
  }
}

export async function updateTeamAsset(
  client: SqlClient,
  teamId: number,
  assetId: number,
  payload: Partial<{
    name: string;
    category: string | null;
    acquisitionDate: string | null;
    value: number;
    locationLabel: string | null;
    conditionLabel: string | null;
    notes: string | null;
    photoData: string | null;
  }>
): Promise<ServiceResult<{ asset: AssetDto }>> {
  if (payload.name !== undefined && !payload.name.trim()) {
    return {
      ok: false,
      error: validationError("Nome do bem é obrigatório"),
    };
  }
  try {
    const asset = await assetsRepo.updateAsset(client, assetId, teamId, {
      ...payload,
      name: payload.name?.trim(),
    });
    if (!asset)
      return { ok: false, error: notFoundError("Patrimônio não encontrado") };
    return { ok: true, data: { asset } };
  } catch {
    return { ok: false, error: internalError("Falha ao atualizar patrimônio") };
  }
}

export async function deleteTeamAsset(
  client: SqlClient,
  teamId: number,
  assetId: number
): Promise<ServiceResult<null>> {
  try {
    const ok = await assetsRepo.deleteAsset(client, assetId, teamId);
    if (!ok)
      return { ok: false, error: notFoundError("Patrimônio não encontrado") };
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: internalError("Falha ao excluir patrimônio") };
  }
}

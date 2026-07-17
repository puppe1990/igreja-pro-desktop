import * as staffRepo from "../db/repos/staff";
import * as teamsRepo from "../db/repos/teams";
import type { SqlClient } from "../db/sql-client";
import type { StaffRole } from "../db/types";
import { internalError, notFoundError, validationError } from "./errors";
import type { ServiceResult, StaffDto } from "./types";

export async function listTeamStaff(
  client: SqlClient,
  teamId: number
): Promise<ServiceResult<{ staff: StaffDto[] }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team) return { ok: false, error: notFoundError("Team not found") };
  try {
    const staff = await staffRepo.listTeamStaff(client, teamId);
    return { ok: true, data: { staff } };
  } catch {
    return { ok: false, error: internalError("Failed to list staff") };
  }
}

export async function createTeamStaff(
  client: SqlClient,
  teamId: number,
  payload: {
    name?: string;
    role?: StaffRole;
    phone?: string | null;
    commissionPercent?: number;
    active?: boolean;
    notes?: string | null;
  }
): Promise<ServiceResult<{ staff: StaffDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team) return { ok: false, error: notFoundError("Team not found") };
  const name = payload.name?.trim();
  if (!name)
    return { ok: false, error: validationError("Staff name is required") };
  try {
    const staff = await staffRepo.createStaff(client, {
      teamId,
      name,
      role: payload.role,
      phone: payload.phone,
      commissionPercent: payload.commissionPercent,
      active: payload.active,
      notes: payload.notes,
    });
    return { ok: true, data: { staff } };
  } catch {
    return { ok: false, error: internalError("Failed to create staff") };
  }
}

export async function updateTeamStaff(
  client: SqlClient,
  teamId: number,
  staffId: number,
  payload: Partial<{
    name: string;
    role: StaffRole;
    phone: string | null;
    commissionPercent: number;
    active: boolean;
    notes: string | null;
  }>
): Promise<ServiceResult<{ staff: StaffDto }>> {
  if (payload.name !== undefined && !payload.name.trim()) {
    return { ok: false, error: validationError("Staff name is required") };
  }
  try {
    const staff = await staffRepo.updateStaff(client, staffId, teamId, {
      ...payload,
      name: payload.name?.trim(),
    });
    if (!staff) return { ok: false, error: notFoundError("Staff not found") };
    return { ok: true, data: { staff } };
  } catch {
    return { ok: false, error: internalError("Failed to update staff") };
  }
}

export async function deleteTeamStaff(
  client: SqlClient,
  teamId: number,
  staffId: number
): Promise<ServiceResult<null>> {
  try {
    const ok = await staffRepo.deleteStaff(client, staffId, teamId);
    if (!ok) return { ok: false, error: notFoundError("Staff not found") };
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: internalError("Failed to delete staff") };
  }
}

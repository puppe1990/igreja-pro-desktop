import { invoke } from "@tauri-apps/api/core";
import type {
  AssetDto,
  DashboardDto,
  EventDto,
  FinancialEntryDto,
  MemberDto,
  MinistryDto,
  MinistryMemberDto,
  ReportStatsDto,
  SavedTeamDataFile,
  ServiceResult,
  StaffDto,
  TeamBackupImportSummary,
  TeamDto,
  VisitorDto,
} from "../services/types";
import type { FinancialKind } from "../db/types";

type InvokeResult<T> = ServiceResult<T>;

export async function initDatabase(): Promise<void> {
  await invoke("init_database");
}

export async function listTeams(): Promise<InvokeResult<{ teams: TeamDto[] }>> {
  return invoke("list_teams");
}

export async function getTeam(
  teamId: number
): Promise<InvokeResult<{ team: TeamDto }>> {
  return invoke("get_team", { teamId });
}

export async function createTeam(payload: {
  name: string;
  notes?: string | null;
}): Promise<InvokeResult<{ team: TeamDto }>> {
  return invoke("create_team", { payload });
}

export async function updateTeam(
  teamId: number,
  payload: {
    name?: string;
    notes?: string | null;
    labelCompanyInfo?: string | null;
    labelLogoUrl?: string | null;
  }
): Promise<InvokeResult<{ team: TeamDto }>> {
  return invoke("update_team", { teamId, payload });
}

export async function deleteTeam(teamId: number): Promise<InvokeResult<null>> {
  return invoke("delete_team", { teamId });
}

export async function listTeamMembers(
  teamId: number
): Promise<InvokeResult<{ members: MemberDto[] }>> {
  return invoke("list_team_members", { teamId });
}

export async function createTeamMember(
  teamId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ member: MemberDto }>> {
  return invoke("create_team_member", { teamId, payload });
}

export async function updateTeamMember(
  teamId: number,
  memberId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ member: MemberDto }>> {
  return invoke("update_team_member", { teamId, memberId, payload });
}

export async function deleteTeamMember(
  teamId: number,
  memberId: number
): Promise<InvokeResult<null>> {
  return invoke("delete_team_member", { teamId, memberId });
}

export async function listTeamBirthdays(
  teamId: number,
  month: number
): Promise<InvokeResult<{ members: MemberDto[] }>> {
  return invoke("list_team_birthdays", { teamId, month });
}

export async function listTeamVisitors(
  teamId: number
): Promise<InvokeResult<{ visitors: VisitorDto[] }>> {
  return invoke("list_team_visitors", { teamId });
}

export async function createTeamVisitor(
  teamId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ visitor: VisitorDto }>> {
  return invoke("create_team_visitor", { teamId, payload });
}

export async function updateTeamVisitor(
  teamId: number,
  visitorId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ visitor: VisitorDto }>> {
  return invoke("update_team_visitor", { teamId, visitorId, payload });
}

export async function deleteTeamVisitor(
  teamId: number,
  visitorId: number
): Promise<InvokeResult<null>> {
  return invoke("delete_team_visitor", { teamId, visitorId });
}

export async function convertTeamVisitor(
  teamId: number,
  visitorId: number
): Promise<InvokeResult<{ member: MemberDto; visitor: VisitorDto }>> {
  return invoke("convert_team_visitor", { teamId, visitorId });
}

export async function listTeamStaff(
  teamId: number
): Promise<InvokeResult<{ staff: StaffDto[] }>> {
  return invoke("list_team_staff", { teamId });
}

export async function createTeamStaff(
  teamId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ staff: StaffDto }>> {
  return invoke("create_team_staff", { teamId, payload });
}

export async function updateTeamStaff(
  teamId: number,
  staffId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ staff: StaffDto }>> {
  return invoke("update_team_staff", { teamId, staffId, payload });
}

export async function deleteTeamStaff(
  teamId: number,
  staffId: number
): Promise<InvokeResult<null>> {
  return invoke("delete_team_staff", { teamId, staffId });
}

export async function listTeamMinistries(
  teamId: number
): Promise<InvokeResult<{ ministries: MinistryDto[] }>> {
  return invoke("list_team_ministries", { teamId });
}

export async function createTeamMinistry(
  teamId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ ministry: MinistryDto }>> {
  return invoke("create_team_ministry", { teamId, payload });
}

export async function updateTeamMinistry(
  teamId: number,
  ministryId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ ministry: MinistryDto }>> {
  return invoke("update_team_ministry", { teamId, ministryId, payload });
}

export async function deleteTeamMinistry(
  teamId: number,
  ministryId: number
): Promise<InvokeResult<null>> {
  return invoke("delete_team_ministry", { teamId, ministryId });
}

export async function listTeamMinistryMembers(
  teamId: number,
  ministryId: number
): Promise<InvokeResult<{ members: MinistryMemberDto[] }>> {
  return invoke("list_team_ministry_members", { teamId, ministryId });
}

export async function addTeamMinistryMember(
  teamId: number,
  ministryId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ member: MinistryMemberDto }>> {
  return invoke("add_team_ministry_member", { teamId, ministryId, payload });
}

export async function removeTeamMinistryMember(
  teamId: number,
  ministryId: number,
  memberId: number
): Promise<InvokeResult<null>> {
  return invoke("remove_team_ministry_member", {
    teamId,
    ministryId,
    memberId,
  });
}

export async function listTeamFinancialEntries(
  teamId: number,
  filters?: { kind?: FinancialKind; startDate?: string; endDate?: string }
): Promise<InvokeResult<{ entries: FinancialEntryDto[] }>> {
  return invoke("list_team_financial_entries", { teamId, filters });
}

export async function createTeamFinancialEntry(
  teamId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ entry: FinancialEntryDto }>> {
  return invoke("create_team_financial_entry", { teamId, payload });
}

export async function updateTeamFinancialEntry(
  teamId: number,
  entryId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ entry: FinancialEntryDto }>> {
  return invoke("update_team_financial_entry", { teamId, entryId, payload });
}

export async function deleteTeamFinancialEntry(
  teamId: number,
  entryId: number
): Promise<InvokeResult<null>> {
  return invoke("delete_team_financial_entry", { teamId, entryId });
}

export async function listTeamAssets(
  teamId: number
): Promise<InvokeResult<{ assets: AssetDto[] }>> {
  return invoke("list_team_assets", { teamId });
}

export async function createTeamAsset(
  teamId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ asset: AssetDto }>> {
  return invoke("create_team_asset", { teamId, payload });
}

export async function updateTeamAsset(
  teamId: number,
  assetId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ asset: AssetDto }>> {
  return invoke("update_team_asset", { teamId, assetId, payload });
}

export async function deleteTeamAsset(
  teamId: number,
  assetId: number
): Promise<InvokeResult<null>> {
  return invoke("delete_team_asset", { teamId, assetId });
}

export async function listTeamEvents(
  teamId: number
): Promise<InvokeResult<{ events: EventDto[] }>> {
  return invoke("list_team_events", { teamId });
}

export async function createTeamEvent(
  teamId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ event: EventDto }>> {
  return invoke("create_team_event", { teamId, payload });
}

export async function updateTeamEvent(
  teamId: number,
  eventId: number,
  payload: Record<string, unknown>
): Promise<InvokeResult<{ event: EventDto }>> {
  return invoke("update_team_event", { teamId, eventId, payload });
}

export async function deleteTeamEvent(
  teamId: number,
  eventId: number
): Promise<InvokeResult<null>> {
  return invoke("delete_team_event", { teamId, eventId });
}

export async function getTeamDashboard(
  teamId: number
): Promise<InvokeResult<{ dashboard: DashboardDto }>> {
  return invoke("get_team_dashboard", { teamId });
}

export async function getTeamReportStats(
  teamId: number,
  options?: { startDate?: string; endDate?: string }
): Promise<InvokeResult<{ stats: ReportStatsDto }>> {
  return invoke("get_team_report_stats", {
    teamId,
    startDate: options?.startDate ?? null,
    endDate: options?.endDate ?? null,
  });
}

export async function exportFullBackup(
  filename: string
): Promise<InvokeResult<SavedTeamDataFile>> {
  return invoke("export_full_backup", { filename });
}

export async function deleteAllData(): Promise<
  InvokeResult<{ deletedTeams: number }>
> {
  return invoke("delete_all_data");
}

export async function importTeamBackup(
  teamId: number,
  payload: unknown
): Promise<InvokeResult<TeamBackupImportSummary>> {
  const jsonContent =
    typeof payload === "string" ? payload : JSON.stringify(payload);
  return invoke("import_team_backup", { teamId, jsonContent });
}

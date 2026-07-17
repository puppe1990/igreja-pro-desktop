import * as assetsRepo from "../db/repos/assets";
import * as eventsRepo from "../db/repos/events";
import * as financialRepo from "../db/repos/financial-entries";
import * as membersRepo from "../db/repos/members";
import * as teamsRepo from "../db/repos/teams";
import * as visitorsRepo from "../db/repos/visitors";
import type { SqlClient } from "../db/sql-client";
import type { FinancialKind } from "../db/types";
import { internalError, notFoundError } from "./errors";
import type { DashboardDto, ReportStatsDto, ServiceResult } from "./types";

function sumByKind(
  entries: Array<{ kind: FinancialKind; amount: number }>,
  kind: FinancialKind
): number {
  return entries
    .filter((entry) => entry.kind === kind)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

export async function getTeamReportStats(
  client: SqlClient,
  teamId: number,
  options?: { startDate?: string; endDate?: string }
): Promise<ServiceResult<{ stats: ReportStatsDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team) return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const [members, visitors, events, assets, entries] = await Promise.all([
      membersRepo.listTeamMembers(client, teamId),
      visitorsRepo.listTeamVisitors(client, teamId),
      eventsRepo.listTeamEvents(client, teamId),
      assetsRepo.listTeamAssets(client, teamId),
      financialRepo.listTeamFinancialEntries(client, teamId, {
        startDate: options?.startDate,
        endDate: options?.endDate,
      }),
    ]);

    const tithes = sumByKind(entries, "tithe");
    const offerings = sumByKind(entries, "offering");
    const donations = sumByKind(entries, "donation");
    const expenses = sumByKind(entries, "expense");
    const month = new Date().getMonth() + 1;
    const birthdays = await membersRepo.listBirthdaysInMonth(
      client,
      teamId,
      month
    );
    const now = Date.now();

    const stats: ReportStatsDto = {
      totalMembers: members.length,
      activeMembers: members.filter((m) => m.status === "active").length,
      totalVisitors: visitors.length,
      totalEvents: events.length,
      totalAssets: assets.length,
      assetValue: assets.reduce((sum, asset) => sum + asset.value, 0),
      tithes,
      offerings,
      donations,
      expenses,
      balance: tithes + offerings + donations - expenses,
      entriesByKind: {
        tithe: entries.filter((e) => e.kind === "tithe").length,
        offering: entries.filter((e) => e.kind === "offering").length,
        donation: entries.filter((e) => e.kind === "donation").length,
        expense: entries.filter((e) => e.kind === "expense").length,
      },
      birthdaysThisMonth: birthdays.map((m) => ({
        id: m.id,
        name: m.name,
        birthDate: m.birthDate ?? "",
      })),
      upcomingEvents: events
        .filter((e) => e.startsAt >= now && e.status === "scheduled")
        .slice(0, 10)
        .map((e) => ({
          id: e.id,
          title: e.title,
          startsAt: e.startsAt,
          eventType: e.eventType,
        })),
      recentEntries: entries.slice(0, 15).map((e) => ({
        id: e.id,
        kind: e.kind,
        amount: e.amount,
        entryDate: e.entryDate,
        memberName: e.memberName ?? null,
      })),
    };
    return { ok: true, data: { stats } };
  } catch {
    return { ok: false, error: internalError("Falha ao carregar relatórios") };
  }
}

export async function getTeamDashboard(
  client: SqlClient,
  teamId: number
): Promise<ServiceResult<{ dashboard: DashboardDto }>> {
  const team = await teamsRepo.getTeamById(client, teamId);
  if (!team) return { ok: false, error: notFoundError("Igreja não encontrada") };
  try {
    const now = new Date();
    const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    const endDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-31`;
    const [members, visitors, events, entries, birthdays] = await Promise.all([
      membersRepo.listTeamMembers(client, teamId),
      visitorsRepo.listTeamVisitors(client, teamId),
      eventsRepo.listTeamEvents(client, teamId),
      financialRepo.listTeamFinancialEntries(client, teamId, {
        startDate,
        endDate,
      }),
      membersRepo.listBirthdaysInMonth(
        client,
        teamId,
        now.getMonth() + 1
      ),
    ]);

    const tithes = sumByKind(entries, "tithe");
    const offerings = sumByKind(entries, "offering");
    const donations = sumByKind(entries, "donation");
    const expenses = sumByKind(entries, "expense");
    const day = now.getDate();

    const dashboard: DashboardDto = {
      activeMembers: members.filter((m) => m.status === "active").length,
      visitors: visitors.filter((v) => !v.convertedMemberId).length,
      monthTithes: tithes,
      monthOfferings: offerings,
      monthDonations: donations,
      monthExpenses: expenses,
      monthBalance: tithes + offerings + donations - expenses,
      birthdaysThisWeek: birthdays
        .filter((m) => {
          if (!m.birthDate) return false;
          const bDay = Number(m.birthDate.slice(8, 10));
          return Math.abs(bDay - day) <= 7;
        })
        .map((m) => ({
          id: m.id,
          name: m.name,
          birthDate: m.birthDate ?? "",
        })),
      upcomingEvents: events
        .filter((e) => e.startsAt >= Date.now() && e.status === "scheduled")
        .slice(0, 5)
        .map((e) => ({
          id: e.id,
          title: e.title,
          startsAt: e.startsAt,
        })),
    };
    return { ok: true, data: { dashboard } };
  } catch {
    return { ok: false, error: internalError("Falha ao carregar início") };
  }
}

import { afterEach, describe, expect, it } from "vitest";
import * as assetsService from "../../services/assets";
import * as eventsService from "../../services/events";
import * as financialService from "../../services/financial-entries";
import * as membersService from "../../services/members";
import * as ministriesService from "../../services/ministries";
import * as reportsService from "../../services/reports";
import * as teamsService from "../../services/teams";
import * as visitorsService from "../../services/visitors";
import { createTestDatabase } from "../helpers/test-db";

describe("igreja domain", () => {
  let closeDb: (() => void) | null = null;

  afterEach(() => {
    closeDb?.();
    closeDb = null;
  });

  it("creates member, financial entries, visitor conversion and ministry link", async () => {
    const { client, close } = await createTestDatabase();
    closeDb = close;

    const teamResult = await teamsService.createTeam(client, {
      name: "Igreja Central",
    });
    expect(teamResult.ok).toBe(true);
    if (!teamResult.ok) return;
    const teamId = teamResult.data.team.id;

    const memberResult = await membersService.createTeamMember(client, teamId, {
      name: "Maria Silva",
      memberCode: "M001",
      birthDate: "1990-05-10",
      status: "active",
    });
    expect(memberResult.ok).toBe(true);
    if (!memberResult.ok) return;

    const tithe = await financialService.createTeamFinancialEntry(
      client,
      teamId,
      {
        kind: "tithe",
        amount: 150,
        entryDate: "2026-07-01",
        memberId: memberResult.data.member.id,
      }
    );
    expect(tithe.ok).toBe(true);

    const expense = await financialService.createTeamFinancialEntry(
      client,
      teamId,
      {
        kind: "expense",
        amount: 40,
        entryDate: "2026-07-02",
        category: "Energia",
      }
    );
    expect(expense.ok).toBe(true);

    const visitor = await visitorsService.createTeamVisitor(client, teamId, {
      name: "João Visitante",
      phone: "11999999999",
    });
    expect(visitor.ok).toBe(true);
    if (!visitor.ok) return;

    const converted = await visitorsService.convertVisitorToMember(
      client,
      teamId,
      visitor.data.visitor.id
    );
    expect(converted.ok).toBe(true);

    const ministry = await ministriesService.createTeamMinistry(
      client,
      teamId,
      {
        name: "Louvor",
        description: "Ministério de louvor",
      }
    );
    expect(ministry.ok).toBe(true);
    if (!ministry.ok) return;

    const linked = await ministriesService.addTeamMinistryMember(
      client,
      teamId,
      ministry.data.ministry.id,
      { memberId: memberResult.data.member.id, role: "singer" }
    );
    expect(linked.ok).toBe(true);

    const event = await eventsService.createTeamEvent(client, teamId, {
      title: "Culto de domingo",
      startsAt: Date.now() + 86_400_000,
      eventType: "culto",
      ministryId: ministry.data.ministry.id,
    });
    expect(event.ok).toBe(true);

    const asset = await assetsService.createTeamAsset(client, teamId, {
      name: "Projetor",
      value: 2500,
      category: "Áudio e vídeo",
    });
    expect(asset.ok).toBe(true);

    const report = await reportsService.getTeamReportStats(client, teamId);
    expect(report.ok).toBe(true);
    if (!report.ok) return;
    expect(report.data.stats.totalMembers).toBeGreaterThanOrEqual(2);
    expect(report.data.stats.tithes).toBe(150);
    expect(report.data.stats.expenses).toBe(40);
    expect(report.data.stats.balance).toBe(110);
    expect(report.data.stats.totalAssets).toBe(1);
  });
});

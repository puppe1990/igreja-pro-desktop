import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamLayout } from "@/components/shared/TeamLayout";
import * as api from "@/api/desktop-api";
import type { ReportStatsDto, TeamDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function TeamReportsPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [stats, setStats] = useState<ReportStatsDto | null>(null);

  useEffect(() => {
    void (async () => {
      const teamResult = await api.getTeam(id);
      if (teamResult.ok) setTeam(teamResult.data.team);
      const statsResult = await api.getTeamReportStats(id);
      if (statsResult.ok) setStats(statsResult.data.stats);
    })();
  }, [id]);

  if (!team) return <ChurchPageLoader />;

  return (
    <TeamLayout team={team} activeMenuItem="reports">
      <PageHeader
        title="Relatórios"
        subtitle="Resumo financeiro e operacional"
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {[
          ["Membros", stats?.totalMembers ?? 0],
          ["Ativos", stats?.activeMembers ?? 0],
          ["Visitantes", stats?.totalVisitors ?? 0],
          ["Eventos", stats?.totalEvents ?? 0],
          ["Dízimos", money(stats?.tithes ?? 0)],
          ["Ofertas", money(stats?.offerings ?? 0)],
          ["Doações", money(stats?.donations ?? 0)],
          ["Saldo", money(stats?.balance ?? 0)],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            className="bg-white border border-gray-200 rounded-xl p-3"
          >
            <div className="text-xs text-gray-500">{label}</div>
            <div className="text-lg font-bold">{value}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-gray-200 rounded-2xl p-4">
          <h2 className="font-semibold mb-3">Últimos lançamentos</h2>
          <div className="space-y-2">
            {(stats?.recentEntries ?? []).map((entry) => (
              <div
                key={entry.id}
                className="text-sm flex justify-between border-b border-gray-100 pb-2"
              >
                <span>
                  {entry.kind} · {entry.memberName ?? "—"}
                </span>
                <span>{money(entry.amount)}</span>
              </div>
            ))}
            {(stats?.recentEntries.length ?? 0) === 0 && (
              <p className="text-sm text-gray-500">Sem lançamentos.</p>
            )}
          </div>
        </section>
        <section className="bg-white border border-gray-200 rounded-2xl p-4">
          <h2 className="font-semibold mb-3">Patrimônio</h2>
          <p className="text-sm text-gray-600">
            {stats?.totalAssets ?? 0} bens · {money(stats?.assetValue ?? 0)}
          </p>
          <h2 className="font-semibold mt-4 mb-3">Aniversariantes do mês</h2>
          <div className="space-y-2">
            {(stats?.birthdaysThisMonth ?? []).map((m) => (
              <div
                key={m.id}
                className="text-sm flex justify-between border-b border-gray-100 pb-2"
              >
                <span>{m.name}</span>
                <span>{m.birthDate}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </TeamLayout>
  );
}

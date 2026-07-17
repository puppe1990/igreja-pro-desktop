import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Cake, CalendarDays, HandCoins, UserPlus, Users } from "lucide-react";
import * as api from "@/api/desktop-api";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamLayout } from "@/components/shared/TeamLayout";
import type { DashboardDto, TeamDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

function money(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function TeamDashboardPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [dashboard, setDashboard] = useState<DashboardDto | null>(null);

  useEffect(() => {
    void (async () => {
      const teamResult = await api.getTeam(id);
      if (teamResult.ok) setTeam(teamResult.data.team);
      const dashResult = await api.getTeamDashboard(id);
      if (dashResult.ok) setDashboard(dashResult.data.dashboard);
    })();
  }, [id]);

  if (!team) {
    return <ChurchPageLoader label="Carregando igreja..." />;
  }

  const cards = [
    {
      label: "Membros ativos",
      value: dashboard?.activeMembers ?? 0,
      icon: Users,
      href: `/teams/${id}/members`,
    },
    {
      label: "Visitantes",
      value: dashboard?.visitors ?? 0,
      icon: UserPlus,
      href: `/teams/${id}/visitors`,
    },
    {
      label: "Dízimos (mês)",
      value: money(dashboard?.monthTithes ?? 0),
      icon: HandCoins,
      href: `/teams/${id}/finance`,
    },
    {
      label: "Saldo do mês",
      value: money(dashboard?.monthBalance ?? 0),
      icon: HandCoins,
      href: `/teams/${id}/reports`,
    },
  ];

  return (
    <TeamLayout team={team} activeMenuItem="dashboard">
      <PageHeader
        title="Início"
        subtitle="Visão geral da secretaria da igreja"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.href}
            className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">{card.label}</span>
              <card.icon className="w-5 h-5 text-[#4C1D95]" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{card.value}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-gray-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Cake className="w-5 h-5 text-amber-600" />
            <h2 className="font-semibold">Aniversariantes</h2>
          </div>
          {(dashboard?.birthdaysThisWeek.length ?? 0) === 0 ? (
            <p className="text-sm text-gray-500">
              Nenhum aniversariante próximo.
            </p>
          ) : (
            <ul className="space-y-2">
              {dashboard?.birthdaysThisWeek.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between text-sm border-b border-gray-100 pb-2"
                >
                  <span>{item.name}</span>
                  <span className="text-gray-500">{item.birthDate}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-gray-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays className="w-5 h-5 text-[#4C1D95]" />
            <h2 className="font-semibold">Próximos eventos</h2>
          </div>
          {(dashboard?.upcomingEvents.length ?? 0) === 0 ? (
            <p className="text-sm text-gray-500">Nenhum evento agendado.</p>
          ) : (
            <ul className="space-y-2">
              {dashboard?.upcomingEvents.map((event) => (
                <li
                  key={event.id}
                  className="flex justify-between text-sm border-b border-gray-100 pb-2"
                >
                  <span>{event.title}</span>
                  <span className="text-gray-500">
                    {new Date(event.startsAt).toLocaleString("pt-BR")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </TeamLayout>
  );
}

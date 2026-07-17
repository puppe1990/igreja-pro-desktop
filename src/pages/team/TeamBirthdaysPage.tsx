import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Cake } from "lucide-react";
import * as api from "@/api/desktop-api";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamLayout } from "@/components/shared/TeamLayout";
import { formSelectClass, primaryGradientIconCircle } from "@/lib/styles";
import type { MemberDto, TeamDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

export function TeamBirthdaysPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  useEffect(() => {
    void (async () => {
      const teamResult = await api.getTeam(id);
      if (teamResult.ok) setTeam(teamResult.data.team);
      const result = await api.listTeamBirthdays(id, month);
      if (result.ok) setMembers(result.data.members);
    })();
  }, [id, month]);

  if (!team) return <ChurchPageLoader />;

  return (
    <TeamLayout team={team} activeMenuItem="birthdays">
      <PageHeader
        title="Aniversariantes"
        subtitle="Membros por mês de nascimento"
      />
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-4">
        <select
          className={formSelectClass + " max-w-xs"}
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>
              {new Date(2000, m - 1, 1).toLocaleString("pt-BR", {
                month: "long",
              })}
            </option>
          ))}
        </select>
        {members.length === 0 ? (
          <EmptyState
            icon={Cake}
            title="Nenhum aniversariante"
            message="Não há membros com aniversário neste mês."
            iconClassName={primaryGradientIconCircle}
          />
        ) : (
          <div className="space-y-2">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex justify-between border border-gray-100 rounded-xl p-3"
              >
                <span className="font-medium">{member.name}</span>
                <span className="text-gray-500">{member.birthDate}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </TeamLayout>
  );
}

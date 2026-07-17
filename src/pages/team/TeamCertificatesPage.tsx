import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FileBadge } from "lucide-react";
import * as api from "@/api/desktop-api";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamLayout } from "@/components/shared/TeamLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { printCertificate, printMemberCard } from "@/lib/print-member-card";
import { formSelectClass, primaryGradientButton } from "@/lib/styles";
import type { MemberDto, TeamDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

export function TeamCertificatesPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [memberId, setMemberId] = useState("");
  const [certType, setCertType] = useState("membership");
  const [customBody, setCustomBody] = useState("");

  useEffect(() => {
    void (async () => {
      const teamResult = await api.getTeam(id);
      if (teamResult.ok) setTeam(teamResult.data.team);
      const membersResult = await api.listTeamMembers(id);
      if (membersResult.ok) setMembers(membersResult.data.members);
    })();
  }, [id]);

  if (!team) return <ChurchPageLoader />;
  const member = members.find((m) => m.id === Number(memberId));

  const titles: Record<string, string> = {
    membership: "Certificado de Membro",
    baptism: "Certificado de Batismo",
    dedication: "Certificado de Dedicação",
    custom: "Certificado",
  };

  const defaultBodies: Record<string, string> = {
    membership: "é membro desta igreja e encontra-se em comunhão.",
    baptism: "foi batizado(a) nas águas, confessando sua fé em Jesus Cristo.",
    dedication: "foi apresentado(a)/dedicado(a) a Deus nesta comunidade.",
    custom: customBody || "participou das atividades desta igreja.",
  };

  return (
    <TeamLayout team={team} activeMenuItem="certificates">
      <PageHeader
        title="Certificados e carteirinhas"
        subtitle="Impressão de documentos para membros"
      />
      <div className="bg-white border border-gray-200 rounded-2xl p-4 max-w-xl space-y-3">
        <div className="space-y-2">
          <Label>Membro</Label>
          <select
            className={formSelectClass}
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
          >
            <option value="">Selecione...</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label>Tipo de certificado</Label>
          <select
            className={formSelectClass}
            value={certType}
            onChange={(e) => setCertType(e.target.value)}
          >
            <option value="membership">Membresia</option>
            <option value="baptism">Batismo</option>
            <option value="dedication">Dedicação</option>
            <option value="custom">Personalizado</option>
          </select>
        </div>
        {certType === "custom" && (
          <div className="space-y-2">
            <Label>Texto</Label>
            <Input
              value={customBody}
              onChange={(e) => setCustomBody(e.target.value)}
            />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            className={primaryGradientButton}
            disabled={!member}
            onClick={() => {
              if (!member) return;
              printCertificate({
                churchName: team.name,
                logoUrl: team.labelLogoUrl,
                memberName: member.name,
                title: titles[certType],
                body: defaultBodies[certType],
                dateLabel: new Date().toLocaleDateString("pt-BR"),
              });
            }}
          >
            <FileBadge className="w-4 h-4 mr-1" />
            Imprimir certificado
          </Button>
          <Button
            variant="outline"
            disabled={!member}
            onClick={() => {
              if (!member) return;
              printMemberCard({
                churchName: team.name,
                logoUrl: team.labelLogoUrl,
                memberName: member.name,
                memberCode: member.memberCode,
                status: member.status,
                membershipDate: member.membershipDate,
                document: member.document,
              });
            }}
          >
            Imprimir carteirinha
          </Button>
        </div>
      </div>
    </TeamLayout>
  );
}

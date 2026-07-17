import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Church, Plus } from "lucide-react";
import * as api from "@/api/desktop-api";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { TeamLayout } from "@/components/shared/TeamLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
import {
  accentButton,
  formSelectClass,
  primaryGradientButton,
  primaryGradientIconCircle,
} from "@/lib/styles";
import type {
  MemberDto,
  MinistryDto,
  MinistryMemberDto,
  StaffDto,
  TeamDto,
} from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

export function TeamMinistriesPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [ministries, setMinistries] = useState<MinistryDto[]>([]);
  const [staff, setStaff] = useState<StaffDto[]>([]);
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [ministryMembers, setMinistryMembers] = useState<MinistryMemberDto[]>(
    []
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [leaderStaffId, setLeaderStaffId] = useState("");
  const [memberToAdd, setMemberToAdd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const teamResult = await api.getTeam(id);
    if (teamResult.ok) setTeam(teamResult.data.team);
    const ministriesResult = await api.listTeamMinistries(id);
    if (ministriesResult.ok) setMinistries(ministriesResult.data.ministries);
    const staffResult = await api.listTeamStaff(id);
    if (staffResult.ok) setStaff(staffResult.data.staff);
    const membersResult = await api.listTeamMembers(id);
    if (membersResult.ok) setMembers(membersResult.data.members);
  };

  const loadMembers = async (ministryId: number) => {
    const result = await api.listTeamMinistryMembers(id, ministryId);
    if (result.ok) setMinistryMembers(result.data.members);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId]);
  useEffect(() => {
    if (selectedId) void loadMembers(selectedId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = await api.createTeamMinistry(id, {
      name,
      description: description || null,
      leaderStaffId: leaderStaffId ? Number(leaderStaffId) : null,
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setName("");
    setDescription("");
    setLeaderStaffId("");
    await load();
  };

  const deleteConfirm = useDeleteConfirm<MinistryDto>(async (ministry) => {
    await api.deleteTeamMinistry(id, ministry.id);
    if (selectedId === ministry.id) {
      setSelectedId(null);
      setMinistryMembers([]);
    }
    await load();
  });

  if (!team) return <ChurchPageLoader />;

  return (
    <TeamLayout team={team} activeMenuItem="ministries">
      <PageHeader
        title="Ministérios e células"
        subtitle="Grupos, líderes e participantes"
      />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
          <h2 className="font-semibold">Novo ministério</h2>
          <div className="space-y-2">
            <Label>Nome *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Líder</Label>
            <select
              className={formSelectClass}
              value={leaderStaffId}
              onChange={(e) => setLeaderStaffId(e.target.value)}
            >
              <option value="">—</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button
            className={primaryGradientButton}
            onClick={() => void handleSave()}
            disabled={saving}
          >
            <Plus className="w-4 h-4 mr-1" />
            Criar
          </Button>
        </section>
        <section className="bg-white border border-gray-200 rounded-2xl p-4">
          {ministries.length === 0 ? (
            <EmptyState
              icon={Church}
              title="Sem ministérios"
              message="Crie ministérios, células e grupos."
              iconClassName={primaryGradientIconCircle}
            />
          ) : (
            <div className="space-y-2">
              {ministries.map((ministry) => (
                <div
                  key={ministry.id}
                  className={`border rounded-xl p-3 ${selectedId === ministry.id ? "border-violet-400 bg-violet-50" : "border-gray-100"}`}
                >
                  <div className="flex justify-between gap-2">
                    <button
                      type="button"
                      className="text-left"
                      onClick={() => setSelectedId(ministry.id)}
                    >
                      <div className="font-medium">{ministry.name}</div>
                      <div className="text-sm text-gray-500">
                        {ministry.memberCount ?? 0} membros ·{" "}
                        {ministry.leaderName ?? "sem líder"}
                      </div>
                    </button>
                    <Button
                      size="sm"
                      className={accentButton}
                      onClick={() => deleteConfirm.requestDelete(ministry)}
                    >
                      Excluir
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
          <h2 className="font-semibold">Participantes</h2>
          {!selectedId ? (
            <p className="text-sm text-gray-500">Selecione um ministério.</p>
          ) : (
            <>
              <div className="flex gap-2">
                <select
                  className={formSelectClass}
                  value={memberToAdd}
                  onChange={(e) => setMemberToAdd(e.target.value)}
                >
                  <option value="">Membro...</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <Button
                  className={primaryGradientButton}
                  onClick={async () => {
                    if (!memberToAdd || !selectedId) return;
                    await api.addTeamMinistryMember(id, selectedId, {
                      memberId: Number(memberToAdd),
                    });
                    setMemberToAdd("");
                    await loadMembers(selectedId);
                    await load();
                  }}
                >
                  Vincular
                </Button>
              </div>
              <div className="space-y-2">
                {ministryMembers.map((mm) => (
                  <div
                    key={mm.id}
                    className="flex justify-between items-center border border-gray-100 rounded-lg p-2 text-sm"
                  >
                    <span>{mm.memberName}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        if (!selectedId) return;
                        await api.removeTeamMinistryMember(
                          id,
                          selectedId,
                          mm.memberId
                        );
                        await loadMembers(selectedId);
                        await load();
                      }}
                    >
                      Remover
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
      <DeleteConfirmModal
        isOpen={deleteConfirm.open}
        title="Excluir ministério"
        description={`Excluir ${deleteConfirm.item?.name ?? ""}?`}
        onConfirm={() => void deleteConfirm.confirm()}
        onClose={deleteConfirm.close}
        isDeleting={deleteConfirm.deleting}
      />
    </TeamLayout>
  );
}

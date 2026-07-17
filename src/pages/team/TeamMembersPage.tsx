import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { IdCard, Plus, Users } from "lucide-react";
import * as api from "@/api/desktop-api";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordDetailModal } from "@/components/shared/RecordDetailModal";
import { SearchInput } from "@/components/shared/SearchInput";
import { TeamLayout } from "@/components/shared/TeamLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
import { printMemberCard } from "@/lib/print-member-card";
import {
  accentButton,
  formSelectClass,
  primaryGradientButton,
  primaryGradientIconCircle,
} from "@/lib/styles";
import type { MemberDto, TeamDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  document: "",
  memberCode: "",
  status: "active",
  birthDate: "",
  baptismDate: "",
  membershipDate: "",
  address: "",
  notes: "",
};

export function TeamMembersPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewing, setViewing] = useState<MemberDto | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const teamResult = await api.getTeam(id);
    if (teamResult.ok) setTeam(teamResult.data.team);
    const membersResult = await api.listTeamMembers(id);
    if (membersResult.ok) setMembers(membersResult.data.members);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return members;
    return members.filter(
      (member) =>
        member.name.toLowerCase().includes(query) ||
        member.phone?.toLowerCase().includes(query) ||
        member.memberCode?.toLowerCase().includes(query) ||
        member.document?.toLowerCase().includes(query)
    );
  }, [members, searchQuery]);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  };

  const startEdit = (member: MemberDto) => {
    setViewing(null);
    setEditingId(member.id);
    setForm({
      name: member.name,
      phone: member.phone ?? "",
      email: member.email ?? "",
      document: member.document ?? "",
      memberCode: member.memberCode ?? "",
      status: member.status,
      birthDate: member.birthDate ?? "",
      baptismDate: member.baptismDate ?? "",
      membershipDate: member.membershipDate ?? "",
      address: member.address ?? "",
      notes: member.notes ?? "",
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const payload = {
      name: form.name,
      phone: form.phone || null,
      email: form.email || null,
      document: form.document || null,
      memberCode: form.memberCode || null,
      status: form.status,
      birthDate: form.birthDate || null,
      baptismDate: form.baptismDate || null,
      membershipDate: form.membershipDate || null,
      address: form.address || null,
      notes: form.notes || null,
    };
    const result = editingId
      ? await api.updateTeamMember(id, editingId, payload)
      : await api.createTeamMember(id, payload);
    setSaving(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    resetForm();
    await load();
  };

  const deleteConfirm = useDeleteConfirm<MemberDto>(async (member) => {
    await api.deleteTeamMember(id, member.id);
    await load();
  });

  if (!team) {
    return <ChurchPageLoader />;
  }

  return (
    <TeamLayout team={team} activeMenuItem="members">
      <PageHeader
        title="Membros"
        subtitle="Cadastro de membros e carteirinhas"
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="xl:col-span-1 bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
          <h2 className="font-semibold">
            {editingId ? "Editar membro" : "Novo membro"}
          </h2>
          <div className="space-y-2">
            <Label>Nome *</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Código</Label>
              <Input
                value={form.memberCode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, memberCode: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>E-mail</Label>
            <Input
              value={form.email}
              onChange={(e) =>
                setForm((f) => ({ ...f, email: e.target.value }))
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label>Documento</Label>
              <Input
                value={form.document}
                onChange={(e) =>
                  setForm((f) => ({ ...f, document: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select
                className={formSelectClass}
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value }))
                }
              >
                <option value="active">Ativo</option>
                <option value="inactive">Inativo</option>
                <option value="transferred">Transferido</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label>Nascimento</Label>
              <Input
                type="date"
                value={form.birthDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, birthDate: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Batismo</Label>
              <Input
                type="date"
                value={form.baptismDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, baptismDate: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Data de membresia</Label>
            <Input
              type="date"
              value={form.membershipDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, membershipDate: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Endereço</Label>
            <Input
              value={form.address}
              onChange={(e) =>
                setForm((f) => ({ ...f, address: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Observações</Label>
            <Input
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2">
            <Button
              className={primaryGradientButton}
              onClick={() => void handleSave()}
              disabled={saving}
            >
              <Plus className="w-4 h-4 mr-1" />
              {editingId ? "Salvar" : "Adicionar"}
            </Button>
            {editingId && (
              <Button variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
            )}
          </div>
        </section>

        <section className="xl:col-span-2 bg-white border border-gray-200 rounded-2xl p-4">
          <div className="mb-3">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Buscar membro..."
            />
          </div>
          {filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Nenhum membro"
              message="Cadastre o primeiro membro da igreja."
              iconClassName={primaryGradientIconCircle}
            />
          ) : (
            <div className="space-y-2">
              {filtered.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-gray-100 rounded-xl p-3"
                >
                  <div>
                    <div className="font-medium">{member.name}</div>
                    <div className="text-sm text-gray-500">
                      {[member.memberCode, member.phone, member.status]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        printMemberCard({
                          churchName: team.name,
                          logoUrl: team.labelLogoUrl,
                          memberName: member.name,
                          memberCode: member.memberCode,
                          status: member.status,
                          membershipDate: member.membershipDate,
                          document: member.document,
                        })
                      }
                    >
                      <IdCard className="w-4 h-4 mr-1" />
                      Carteirinha
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setViewing(member)}
                    >
                      Ver
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startEdit(member)}
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      className={accentButton}
                      onClick={() => deleteConfirm.requestDelete(member)}
                    >
                      Excluir
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <RecordDetailModal
        isOpen={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? ""}
        fields={
          viewing
            ? [
                { label: "Código", value: viewing.memberCode },
                { label: "Telefone", value: viewing.phone },
                { label: "E-mail", value: viewing.email },
                { label: "Documento", value: viewing.document },
                { label: "Status", value: viewing.status },
                { label: "Nascimento", value: viewing.birthDate },
                { label: "Batismo", value: viewing.baptismDate },
                { label: "Membresia", value: viewing.membershipDate },
                { label: "Endereço", value: viewing.address },
                { label: "Notas", value: viewing.notes },
              ]
            : []
        }
      />

      <DeleteConfirmModal
        isOpen={deleteConfirm.open}
        title="Excluir membro"
        description={`Excluir ${deleteConfirm.item?.name ?? ""}?`}
        onConfirm={() => void deleteConfirm.confirm()}
        onClose={deleteConfirm.close}
        isDeleting={deleteConfirm.deleting}
      />
    </TeamLayout>
  );
}

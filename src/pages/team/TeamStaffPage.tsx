import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, UserCog } from "lucide-react";
import * as api from "@/api/desktop-api";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchInput } from "@/components/shared/SearchInput";
import { TeamLayout } from "@/components/shared/TeamLayout";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { RecordDetailModal } from "@/components/shared/RecordDetailModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  formSelectClass,
  primaryGradientButton,
  primaryGradientIconCircle,
} from "@/lib/styles";
import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
import type { StaffDto, TeamDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  pastor: "Pastor(a)",
  secretary: "Secretaria",
  leader: "Líder",
  other: "Outro",
};

export function TeamStaffPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [staff, setStaff] = useState<StaffDto[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewing, setViewing] = useState<StaffDto | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("secretary");
  const [phone, setPhone] = useState("");
  const [commissionPercent, setCommissionPercent] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const teamResult = await api.getTeam(id);
    if (teamResult.ok) setTeam(teamResult.data.team);
    const staffResult = await api.listTeamStaff(id);
    if (staffResult.ok) setStaff(staffResult.data.staff);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return staff;
    return staff.filter(
      (member) =>
        member.name.toLowerCase().includes(query) ||
        ROLE_LABELS[member.role]?.toLowerCase().includes(query)
    );
  }, [staff, searchQuery]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setRole("secretary");
    setPhone("");
    setCommissionPercent("0");
    setError(null);
  };

  const startEdit = (member: StaffDto) => {
    setViewing(null);
    setEditingId(member.id);
    setName(member.name);
    setRole(member.role);
    setPhone(member.phone ?? "");
    setCommissionPercent(String(member.commissionPercent ?? 0));
    setError(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const payload = {
      name,
      role,
      phone: phone || null,
      commissionPercent: Number(commissionPercent) || 0,
    };
    const result = editingId
      ? await api.updateTeamStaff(id, editingId, payload)
      : await api.createTeamStaff(id, payload);
    setSaving(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    resetForm();
    await load();
  };

  const startView = (member: StaffDto) => setViewing(member);

  const deleteConfirm = useDeleteConfirm<StaffDto>(async (member) => {
    const result = await api.deleteTeamStaff(id, member.id);
    if (!result.ok) throw new Error(result.error.message);
    if (editingId === member.id) resetForm();
    await load();
  });

  if (!team) return <ChurchPageLoader />;

  return (
    <TeamLayout team={team} activeMenuItem="staff">
      <PageHeader
        title="Usuários"
        subtitle="Pastores, secretaria e líderes"
      />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold text-gray-900">
              {editingId ? "Editar membro" : "Novo membro"}
            </h2>
            {editingId && (
              <button
                type="button"
                className="text-xs text-[#4C1D95] hover:underline"
                onClick={resetForm}
              >
                Cancelar
              </button>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-name">Nome *</Label>
            <Input
              id="staff-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-role">Função</Label>
            <select
              id="staff-role"
              className={formSelectClass}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="admin">Administrador</option>
              <option value="pastor">Pastor(a)</option>
              <option value="secretary">Secretaria</option>
              <option value="leader">Líder</option>
              <option value="other">Outro</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-phone">Telefone</Label>
            <Input
              id="staff-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-commission">Comissão (%)</Label>
            <Input
              id="staff-commission"
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button
            className={`${primaryGradientButton} w-full`}
            onClick={() => void handleSave()}
            disabled={saving || !name.trim()}
          >
            {!editingId && <Plus className="h-4 w-4 mr-2" />}
            {editingId ? "Atualizar" : "Salvar"}
          </Button>
        </div>
        <div>
          <div className="mb-4">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Buscar equipe..."
            />
          </div>
          {filtered.length === 0 ? (
            <EmptyState
              icon={UserCog}
              iconClassName={primaryGradientIconCircle}
              title="Nenhum membro"
              message="Cadastre usuários da secretaria e liderança."
            />
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-gray-700">
                      Nome
                    </th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-700">
                      Função
                    </th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-700">
                      Comissão
                    </th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-700">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((member) => (
                    <tr
                      key={member.id}
                      className={`border-b border-gray-100 hover:bg-teal-50/40 ${
                        editingId === member.id ? "bg-teal-50/60" : ""
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold text-[#0F766E]">
                        <button
                          type="button"
                          className="font-semibold text-[#0F766E] hover:underline"
                          onClick={() => startView(member)}
                        >
                          {member.name}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        {ROLE_LABELS[member.role] || member.role}
                      </td>
                      <td className="px-4 py-3">{member.commissionPercent}%</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <Button
                            variant="outline"
                            className="h-8 text-xs"
                            onClick={() => startView(member)}
                          >
                            Ver
                          </Button>
                          <Button
                            variant="outline"
                            className="h-8 text-xs"
                            onClick={() => startEdit(member)}
                          >
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            className="h-8 text-xs"
                            onClick={() => deleteConfirm.requestDelete(member)}
                          >
                            Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <RecordDetailModal
        isOpen={viewing != null}
        title={viewing?.name || "Membro"}
        subtitle="Detalhes da equipe"
        onClose={() => setViewing(null)}
        onEdit={
          viewing
            ? () => {
                const member = viewing;
                setViewing(null);
                startEdit(member);
              }
            : undefined
        }
        onDelete={
          viewing
            ? () => {
                const member = viewing;
                setViewing(null);
                deleteConfirm.requestDelete(member);
              }
            : undefined
        }
        fields={[
          { label: "Nome", value: viewing?.name },
          {
            label: "Função",
            value: viewing ? ROLE_LABELS[viewing.role] || viewing.role : null,
          },
          { label: "Telefone", value: viewing?.phone },
          {
            label: "Comissão",
            value:
              viewing != null ? `${viewing.commissionPercent}%` : null,
          },
          {
            label: "Ativo",
            value: viewing?.active === false ? "Não" : "Sim",
          },
          { label: "Observações", value: viewing?.notes },
        ]}
      />

      <DeleteConfirmModal
        isOpen={deleteConfirm.open}
        onClose={deleteConfirm.close}
        onConfirm={() => void deleteConfirm.confirm()}
        title="Excluir membro"
        description={
          deleteConfirm.item
            ? `Excluir "${deleteConfirm.item.name}" da equipe?`
            : "Excluir este membro?"
        }
        itemName={deleteConfirm.item?.name}
        isDeleting={deleteConfirm.deleting}
        confirmLabel="Excluir"
      />
    </TeamLayout>
  );
}

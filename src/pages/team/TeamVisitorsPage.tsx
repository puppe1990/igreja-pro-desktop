import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, UserPlus } from "lucide-react";
import * as api from "@/api/desktop-api";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchInput } from "@/components/shared/SearchInput";
import { TeamLayout } from "@/components/shared/TeamLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDeleteConfirm } from "@/hooks/useDeleteConfirm";
import {
  accentButton,
  primaryGradientButton,
  primaryGradientIconCircle,
} from "@/lib/styles";
import type { TeamDto, VisitorDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

export function TeamVisitorsPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [visitors, setVisitors] = useState<VisitorDto[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [howKnew, setHowKnew] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const teamResult = await api.getTeam(id);
    if (teamResult.ok) setTeam(teamResult.data.team);
    const result = await api.listTeamVisitors(id);
    if (result.ok) setVisitors(result.data.visitors);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return visitors;
    return visitors.filter(
      (v) =>
        v.name.toLowerCase().includes(q) || v.phone?.toLowerCase().includes(q)
    );
  }, [visitors, searchQuery]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = await api.createTeamVisitor(id, {
      name,
      phone: phone || null,
      email: email || null,
      howKnew: howKnew || null,
      notes: notes || null,
      firstVisitAt: Date.now(),
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setName("");
    setPhone("");
    setEmail("");
    setHowKnew("");
    setNotes("");
    await load();
  };

  const deleteConfirm = useDeleteConfirm<VisitorDto>(async (visitor) => {
    await api.deleteTeamVisitor(id, visitor.id);
    await load();
  });

  if (!team) return <ChurchPageLoader />;

  return (
    <TeamLayout team={team} activeMenuItem="visitors">
      <PageHeader
        title="Visitantes"
        subtitle="Registro de visitantes e conversão em membros"
      />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
          <h2 className="font-semibold">Novo visitante</h2>
          <div className="space-y-2">
            <Label>Nome *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Telefone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>E-mail</Label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Como conheceu</Label>
            <Input
              value={howKnew}
              onChange={(e) => setHowKnew(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Observações</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button
            className={primaryGradientButton}
            onClick={() => void handleSave()}
            disabled={saving}
          >
            <Plus className="w-4 h-4 mr-1" />
            Adicionar
          </Button>
        </section>
        <section className="xl:col-span-2 bg-white border border-gray-200 rounded-2xl p-4">
          <div className="mb-3">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Buscar visitante..."
            />
          </div>
          {filtered.length === 0 ? (
            <EmptyState
              icon={UserPlus}
              title="Nenhum visitante"
              message="Registre visitantes dos cultos e eventos."
              iconClassName={primaryGradientIconCircle}
            />
          ) : (
            <div className="space-y-2">
              {filtered.map((visitor) => (
                <div
                  key={visitor.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-gray-100 rounded-xl p-3"
                >
                  <div>
                    <div className="font-medium">{visitor.name}</div>
                    <div className="text-sm text-gray-500">
                      {[
                        visitor.phone,
                        visitor.howKnew,
                        visitor.convertedMemberId ? "Convertido" : "Visitante",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!visitor.convertedMemberId && (
                      <Button
                        size="sm"
                        className={primaryGradientButton}
                        onClick={async () => {
                          await api.convertTeamVisitor(id, visitor.id);
                          await load();
                        }}
                      >
                        Tornar membro
                      </Button>
                    )}
                    <Button
                      size="sm"
                      className={accentButton}
                      onClick={() => deleteConfirm.requestDelete(visitor)}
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
      <DeleteConfirmModal
        isOpen={deleteConfirm.open}
        title="Excluir visitante"
        description={`Excluir ${deleteConfirm.item?.name ?? ""}?`}
        onConfirm={() => void deleteConfirm.confirm()}
        onClose={deleteConfirm.close}
        isDeleting={deleteConfirm.deleting}
      />
    </TeamLayout>
  );
}

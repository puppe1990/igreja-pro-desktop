import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { HandCoins, Plus } from "lucide-react";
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
import type { FinancialEntryDto, MemberDto, TeamDto } from "@/services/types";
import type { FinancialKind } from "@/db/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

const KIND_LABEL: Record<FinancialKind, string> = {
  tithe: "Dízimo",
  offering: "Oferta",
  donation: "Doação",
  expense: "Despesa",
};

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function TeamFinancePage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [entries, setEntries] = useState<FinancialEntryDto[]>([]);
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [kind, setKind] = useState<FinancialKind>("tithe");
  const [amount, setAmount] = useState("");
  const [entryDate, setEntryDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [memberId, setMemberId] = useState("");
  const [category, setCategory] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [notes, setNotes] = useState("");
  const [filterKind, setFilterKind] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const teamResult = await api.getTeam(id);
    if (teamResult.ok) setTeam(teamResult.data.team);
    const membersResult = await api.listTeamMembers(id);
    if (membersResult.ok) setMembers(membersResult.data.members);
    const filters =
      filterKind === "all" ? undefined : { kind: filterKind as FinancialKind };
    const entriesResult = await api.listTeamFinancialEntries(id, filters);
    if (entriesResult.ok) setEntries(entriesResult.data.entries);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId, filterKind]);

  const totals = useMemo(() => {
    const sum = (k: FinancialKind) =>
      entries.filter((e) => e.kind === k).reduce((s, e) => s + e.amount, 0);
    const tithe = sum("tithe");
    const offering = sum("offering");
    const donation = sum("donation");
    const expense = sum("expense");
    return {
      tithe,
      offering,
      donation,
      expense,
      balance: tithe + offering + donation - expense,
    };
  }, [entries]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = await api.createTeamFinancialEntry(id, {
      kind,
      amount: Number(amount.replace(",", ".")),
      entryDate,
      memberId: memberId ? Number(memberId) : null,
      category: category || null,
      paymentMethod: paymentMethod || null,
      notes: notes || null,
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setAmount("");
    setCategory("");
    setPaymentMethod("");
    setNotes("");
    setMemberId("");
    await load();
  };

  const deleteConfirm = useDeleteConfirm<FinancialEntryDto>(async (entry) => {
    await api.deleteTeamFinancialEntry(id, entry.id);
    await load();
  });

  if (!team) return <ChurchPageLoader />;

  return (
    <TeamLayout team={team} activeMenuItem="finance">
      <PageHeader
        title="Financeiro"
        subtitle="Dízimos, ofertas, doações e despesas"
      />
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        {(
          [
            ["Dízimos", totals.tithe],
            ["Ofertas", totals.offering],
            ["Doações", totals.donation],
            ["Despesas", totals.expense],
            ["Saldo", totals.balance],
          ] as const
        ).map(([label, value]) => (
          <div
            key={label}
            className="bg-white border border-gray-200 rounded-xl p-3"
          >
            <div className="text-xs text-gray-500">{label}</div>
            <div className="font-bold text-gray-900">{money(value)}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
          <h2 className="font-semibold">Novo lançamento</h2>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <select
              className={formSelectClass}
              value={kind}
              onChange={(e) => setKind(e.target.value as FinancialKind)}
            >
              <option value="tithe">Dízimo</option>
              <option value="offering">Oferta</option>
              <option value="donation">Doação</option>
              <option value="expense">Despesa</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Valor *</Label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
            />
          </div>
          <div className="space-y-2">
            <Label>Data *</Label>
            <Input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Membro</Label>
            <select
              className={formSelectClass}
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
            >
              <option value="">—</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Forma de pagamento</Label>
            <Input
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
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
            Lançar
          </Button>
        </section>
        <section className="xl:col-span-2 bg-white border border-gray-200 rounded-2xl p-4">
          <div className="mb-3">
            <select
              className={formSelectClass}
              value={filterKind}
              onChange={(e) => setFilterKind(e.target.value)}
            >
              <option value="all">Todos os tipos</option>
              <option value="tithe">Dízimos</option>
              <option value="offering">Ofertas</option>
              <option value="donation">Doações</option>
              <option value="expense">Despesas</option>
            </select>
          </div>
          {entries.length === 0 ? (
            <EmptyState
              icon={HandCoins}
              title="Sem lançamentos"
              message="Registre dízimos, ofertas, doações e despesas."
              iconClassName={primaryGradientIconCircle}
            />
          ) : (
            <div className="space-y-2">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 border border-gray-100 rounded-xl p-3"
                >
                  <div>
                    <div className="font-medium">
                      {KIND_LABEL[entry.kind]} · {money(entry.amount)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {[entry.entryDate, entry.memberName, entry.category]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className={accentButton}
                    onClick={() => deleteConfirm.requestDelete(entry)}
                  >
                    Excluir
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <DeleteConfirmModal
        isOpen={deleteConfirm.open}
        title="Excluir lançamento"
        description="Confirma a exclusão deste lançamento?"
        onConfirm={() => void deleteConfirm.confirm()}
        onClose={deleteConfirm.close}
        isDeleting={deleteConfirm.deleting}
      />
    </TeamLayout>
  );
}

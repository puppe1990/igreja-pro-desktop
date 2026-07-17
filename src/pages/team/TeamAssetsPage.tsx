import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Package, Plus } from "lucide-react";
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
  primaryGradientButton,
  primaryGradientIconCircle,
} from "@/lib/styles";
import type { AssetDto, TeamDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function TeamAssetsPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [assets, setAssets] = useState<AssetDto[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [value, setValue] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [conditionLabel, setConditionLabel] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const teamResult = await api.getTeam(id);
    if (teamResult.ok) setTeam(teamResult.data.team);
    const result = await api.listTeamAssets(id);
    if (result.ok) setAssets(result.data.assets);
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = await api.createTeamAsset(id, {
      name,
      category: category || null,
      value: Number(value.replace(",", ".") || 0),
      locationLabel: locationLabel || null,
      conditionLabel: conditionLabel || null,
      notes: notes || null,
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setName("");
    setCategory("");
    setValue("");
    setLocationLabel("");
    setConditionLabel("");
    setNotes("");
    await load();
  };

  const deleteConfirm = useDeleteConfirm<AssetDto>(async (asset) => {
    await api.deleteTeamAsset(id, asset.id);
    await load();
  });

  if (!team) return <ChurchPageLoader />;

  return (
    <TeamLayout team={team} activeMenuItem="assets">
      <PageHeader title="Patrimônio" subtitle="Bens e equipamentos da igreja" />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
          <h2 className="font-semibold">Novo bem</h2>
          <div className="space-y-2">
            <Label>Nome *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Valor</Label>
            <Input value={value} onChange={(e) => setValue(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Local</Label>
            <Input
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Condição</Label>
            <Input
              value={conditionLabel}
              onChange={(e) => setConditionLabel(e.target.value)}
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
          {assets.length === 0 ? (
            <EmptyState
              icon={Package}
              title="Sem patrimônio"
              message="Cadastre bens e equipamentos da igreja."
              iconClassName={primaryGradientIconCircle}
            />
          ) : (
            <div className="space-y-2">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="flex items-center justify-between gap-2 border border-gray-100 rounded-xl p-3"
                >
                  <div>
                    <div className="font-medium">{asset.name}</div>
                    <div className="text-sm text-gray-500">
                      {[asset.category, money(asset.value), asset.locationLabel]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className={accentButton}
                    onClick={() => deleteConfirm.requestDelete(asset)}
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
        title="Excluir patrimônio"
        description={`Excluir ${deleteConfirm.item?.name ?? ""}?`}
        onConfirm={() => void deleteConfirm.confirm()}
        onClose={deleteConfirm.close}
        isDeleting={deleteConfirm.deleting}
      />
    </TeamLayout>
  );
}

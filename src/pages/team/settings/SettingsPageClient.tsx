import { useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import * as api from "@/api/desktop-api";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { TeamLayout } from "@/components/shared/TeamLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  openLabelsPdfFile,
  revealLabelsPdfInDir,
  type SavedLabelsPdf,
} from "@/lib/labels/save-labels-pdf-file";
import { primaryGradientButton } from "@/lib/styles";
import type { TeamDto } from "@/services/types";

interface SettingsPageClientProps {
  teamId: number;
  team: TeamDto;
  onTeamUpdated: (team: TeamDto) => void;
  onDataChanged: () => Promise<void>;
}

function buildGeneralExportFilename(): string {
  return `igreja-pro-export-${new Date().toISOString().split("T")[0]}.json`;
}

export function SettingsPageClient({
  teamId,
  team,
  onTeamUpdated,
  onDataChanged,
}: SettingsPageClientProps) {
  const [teamName, setTeamName] = useState(team.name);
  const [notes, setNotes] = useState(team.notes ?? "");
  const [logoUrl, setLogoUrl] = useState(team.labelLogoUrl ?? "");
  const [companyInfo, setCompanyInfo] = useState(team.labelCompanyInfo ?? "");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedFile, setSavedFile] = useState<SavedLabelsPdf | null>(null);
  const [deleteAllModalOpen, setDeleteAllModalOpen] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  const showSuccess = (message: string) => {
    setFeedback(message);
    setError(null);
  };

  const showFailure = (message: string) => {
    setError(message);
    setFeedback(null);
  };

  const handleSaveGeneral = async () => {
    if (!teamName.trim()) {
      showFailure("Nome da igreja é obrigatório");
      return;
    }
    setIsSaving(true);
    const result = await api.updateTeam(teamId, {
      name: teamName.trim(),
      notes: notes.trim() || null,
      labelLogoUrl: logoUrl.trim() || null,
      labelCompanyInfo: companyInfo.trim() || null,
    });
    setIsSaving(false);
    if (!result.ok) {
      showFailure(result.error.message);
      return;
    }
    onTeamUpdated(result.data.team);
    showSuccess("Dados da igreja salvos.");
  };

  const handleExport = async () => {
    const result = await api.exportFullBackup(buildGeneralExportFilename());
    if (!result.ok) {
      showFailure(result.error.message);
      return;
    }
    setSavedFile({
      filePath: result.data.filePath,
      fileName: result.data.fileName,
      directory: result.data.directory,
    });
    showSuccess("Backup exportado com sucesso.");
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as unknown;
      const result = await api.importTeamBackup(teamId, payload);
      if (!result.ok) {
        showFailure(result.error.message);
        return;
      }
      await onDataChanged();
      showSuccess(
        `Importação concluída: ${result.data.importedMembers} membros.`
      );
    } catch {
      showFailure("Arquivo JSON inválido.");
    }
  };

  const handleDeleteAll = async () => {
    setIsDeletingAll(true);
    const result = await api.deleteAllData();
    setIsDeletingAll(false);
    setDeleteAllModalOpen(false);
    if (!result.ok) {
      showFailure(result.error.message);
      return;
    }
    showSuccess("Todos os dados foram apagados.");
    window.location.href = "/";
  };

  return (
    <TeamLayout team={team} activeMenuItem="settings">
      <div className="max-w-3xl space-y-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
          <p className="text-sm text-gray-600">
            Dados da instituição, logo para impressões e backup.
          </p>

          <div className="space-y-2">
            <label className="text-sm font-medium">Nome da igreja</label>
            <Input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Observações</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Dados institucionais (impressão)
            </label>
            <Textarea
              value={companyInfo}
              onChange={(e) => setCompanyInfo(e.target.value)}
              rows={3}
              placeholder="CNPJ, endereço, telefone..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              URL ou data URL do logo
            </label>
            <Input
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://... ou data:image/..."
            />
          </div>

          <Button
            className={primaryGradientButton}
            onClick={() => void handleSaveGeneral()}
            disabled={isSaving}
          >
            Salvar
          </Button>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 space-y-3">
          <h2 className="font-semibold">Backup</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => void handleExport()}>
              <Download className="w-4 h-4 mr-1" />
              Exportar JSON
            </Button>
            <label className="inline-flex">
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleImportBackup(file);
                  e.target.value = "";
                }}
              />
              <span className="inline-flex items-center gap-1 rounded-md border px-4 py-2 text-sm cursor-pointer hover:bg-gray-50">
                <Upload className="w-4 h-4" />
                Importar JSON
              </span>
            </label>
          </div>
          {savedFile && (
            <div className="text-sm text-gray-600 flex flex-wrap gap-2">
              <span>{savedFile.fileName}</span>
              <button
                type="button"
                className="text-[#4C1D95] underline"
                onClick={() => void openLabelsPdfFile(savedFile)}
              >
                Abrir
              </button>
              <button
                type="button"
                className="text-[#4C1D95] underline"
                onClick={() => void revealLabelsPdfInDir(savedFile)}
              >
                Mostrar na pasta
              </button>
            </div>
          )}
        </div>

        <div className="bg-white border border-red-100 rounded-2xl p-4 sm:p-6 space-y-3">
          <h2 className="font-semibold text-red-700">Zona de perigo</h2>
          <Button
            variant="outline"
            className="text-red-600 border-red-200"
            onClick={() => setDeleteAllModalOpen(true)}
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Apagar todos os dados
          </Button>
        </div>

        {feedback && (
          <p className="text-sm font-medium text-green-700">{feedback}</p>
        )}
        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      </div>

      <DeleteConfirmModal
        isOpen={deleteAllModalOpen}
        title="Apagar todos os dados"
        description="Isso remove todas as igrejas e registros deste computador. Não pode ser desfeito."
        onConfirm={() => void handleDeleteAll()}
        onClose={() => setDeleteAllModalOpen(false)}
        isDeleting={isDeletingAll}
      />
    </TeamLayout>
  );
}

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CalendarDays, Plus } from "lucide-react";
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
import type { EventDto, MinistryDto, TeamDto } from "@/services/types";
import { ChurchPageLoader } from "@/components/ui/ChurchLoader";

export function TeamEventsPage() {
  const { teamId = "" } = useParams();
  const id = Number(teamId);
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [events, setEvents] = useState<EventDto[]>([]);
  const [ministries, setMinistries] = useState<MinistryDto[]>([]);
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [eventType, setEventType] = useState("culto");
  const [ministryId, setMinistryId] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const teamResult = await api.getTeam(id);
    if (teamResult.ok) setTeam(teamResult.data.team);
    const eventsResult = await api.listTeamEvents(id);
    if (eventsResult.ok) setEvents(eventsResult.data.events);
    const ministriesResult = await api.listTeamMinistries(id);
    if (ministriesResult.ok) setMinistries(ministriesResult.data.ministries);
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const starts = startsAt ? new Date(startsAt).getTime() : 0;
    const result = await api.createTeamEvent(id, {
      title,
      startsAt: starts,
      eventType,
      locationLabel: locationLabel || null,
      notes: notes || null,
      ministryId: ministryId ? Number(ministryId) : null,
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setTitle("");
    setStartsAt("");
    setLocationLabel("");
    setNotes("");
    setMinistryId("");
    await load();
  };

  const deleteConfirm = useDeleteConfirm<EventDto>(async (event) => {
    await api.deleteTeamEvent(id, event.id);
    await load();
  });

  if (!team) return <ChurchPageLoader />;

  return (
    <TeamLayout team={team} activeMenuItem="events">
      <PageHeader title="Agenda" subtitle="Cultos, reuniões e programação" />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <section className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
          <h2 className="font-semibold">Novo evento</h2>
          <div className="space-y-2">
            <Label>Título *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Início *</Label>
            <Input
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <select
              className={formSelectClass}
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
            >
              <option value="culto">Culto</option>
              <option value="reuniao">Reunião</option>
              <option value="celula">Célula</option>
              <option value="evento">Evento</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Ministério</Label>
            <select
              className={formSelectClass}
              value={ministryId}
              onChange={(e) => setMinistryId(e.target.value)}
            >
              <option value="">—</option>
              {ministries.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Local</Label>
            <Input
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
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
            Agendar
          </Button>
        </section>
        <section className="xl:col-span-2 bg-white border border-gray-200 rounded-2xl p-4">
          {events.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Agenda vazia"
              message="Cadastre cultos e eventos da programação."
              iconClassName={primaryGradientIconCircle}
            />
          ) : (
            <div className="space-y-2">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between gap-2 border border-gray-100 rounded-xl p-3"
                >
                  <div>
                    <div className="font-medium">{event.title}</div>
                    <div className="text-sm text-gray-500">
                      {[
                        new Date(event.startsAt).toLocaleString("pt-BR"),
                        event.eventType,
                        event.locationLabel,
                        event.ministryName,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className={accentButton}
                    onClick={() => deleteConfirm.requestDelete(event)}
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
        title="Excluir evento"
        description={`Excluir ${deleteConfirm.item?.title ?? ""}?`}
        onConfirm={() => void deleteConfirm.confirm()}
        onClose={deleteConfirm.close}
        isDeleting={deleteConfirm.deleting}
      />
    </TeamLayout>
  );
}

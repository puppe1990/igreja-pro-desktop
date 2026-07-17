import { CalendarDays, Church, Pencil, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";

interface TeamCardProps {
  id: number;
  name: string;
  createdAt: Date | number | string;
  notes: string | null;
  memberCount?: number;
  eventCount?: number;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
  isDeleting?: boolean;
  canDelete?: boolean;
}

export function TeamCard({
  id,
  name,
  createdAt,
  notes,
  memberCount = 0,
  eventCount = 0,
  onEdit,
  onDelete,
  isDeleting = false,
  canDelete = true,
}: TeamCardProps) {
  const dateObj =
    createdAt instanceof Date ? createdAt : new Date(createdAt);
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(dateObj);

  return (
    <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-violet-200 h-full flex flex-col">
      <div className="flex items-start justify-between mb-4 sm:mb-5">
        <Link
          to={`/teams/${id}/dashboard`}
          className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 group"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-[#4C1D95] to-[#7C3AED] rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform flex-shrink-0">
            <Church className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg sm:text-xl text-gray-900 mb-1 truncate">
              {name}
            </h3>
            <p className="text-xs text-gray-500 font-medium">
              Criada em {formatted}
            </p>
          </div>
        </Link>
        <div className="flex gap-1">
          {onEdit && (
            <button
              type="button"
              aria-label="Editar"
              className="p-2 rounded-lg hover:bg-violet-50 text-gray-600"
              onClick={() => onEdit(id)}
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          {onDelete && canDelete && (
            <button
              type="button"
              aria-label="Excluir"
              className="p-2 rounded-lg hover:bg-red-50 text-red-600"
              disabled={isDeleting}
              onClick={() => onDelete(id)}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <Link to={`/teams/${id}/dashboard`} className="flex-1">
        {notes && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">{notes}</p>
        )}
        <div className="grid grid-cols-2 gap-3 mt-auto">
          <div className="bg-violet-50 rounded-xl p-3">
            <div className="flex items-center gap-2 text-xs text-violet-700 mb-1">
              <Users className="w-3.5 h-3.5" />
              Membros
            </div>
            <div className="text-lg font-bold text-gray-900">{memberCount}</div>
          </div>
          <div className="bg-amber-50 rounded-xl p-3">
            <div className="flex items-center gap-2 text-xs text-amber-700 mb-1">
              <CalendarDays className="w-3.5 h-3.5" />
              Eventos
            </div>
            <div className="text-lg font-bold text-gray-900">{eventCount}</div>
          </div>
        </div>
      </Link>
    </div>
  );
}

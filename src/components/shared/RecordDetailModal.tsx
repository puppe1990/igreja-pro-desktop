import type { ReactNode } from "react";
import { Eye, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export type RecordDetailField = {
  label: string;
  value: ReactNode;
};

interface RecordDetailModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  fields: RecordDetailField[];
  media?: ReactNode;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function RecordDetailModal({
  isOpen,
  title,
  subtitle,
  fields,
  media,
  onClose,
  onEdit,
  onDelete,
}: RecordDetailModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50">
      <div
        className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="bg-gradient-to-r from-[#4C1D95] to-[#7C3AED] px-4 sm:px-6 py-4 flex items-center justify-between rounded-t-xl sm:rounded-t-2xl">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <Eye className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-white truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-white/85 text-sm truncate">{subtitle}</p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-white/20 h-8 w-8 p-0 flex-shrink-0"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          {media ? (
            <div className="w-full overflow-hidden rounded-xl border border-gray-100 bg-gradient-to-b from-teal-50 to-white">
              {media}
            </div>
          ) : null}
          <dl className="space-y-3">
            {fields.map((field) => (
              <div
                key={field.label}
                className="grid grid-cols-[120px_1fr] gap-3 border-b border-gray-100 pb-2 last:border-0"
              >
                <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {field.label}
                </dt>
                <dd className="text-sm text-gray-900 break-words">
                  {field.value === null ||
                  field.value === undefined ||
                  field.value === ""
                    ? "—"
                    : field.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="px-4 sm:px-6 py-4 border-t border-gray-200 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="text-gray-700 hover:bg-gray-100"
          >
            Fechar
          </Button>
          {onEdit && (
            <Button
              type="button"
              variant="outline"
              onClick={onEdit}
              className="border-teal-200 text-[#0F766E] hover:bg-teal-50"
            >
              <Pencil className="h-4 w-4 mr-2" />
              Editar
            </Button>
          )}
          {onDelete && (
            <Button
              type="button"
              onClick={onDelete}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Excluir
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useCallback, useState } from "react";

/**
 * Delete confirmation for Tauri/WebView where window.confirm is unreliable.
 */
export function useDeleteConfirm<T>(
  onDelete: (item: T) => Promise<void> | void
) {
  const [item, setItem] = useState<T | null>(null);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestDelete = useCallback((next: T) => {
    setItem(next);
    setError(null);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    if (deleting) return;
    setOpen(false);
    setItem(null);
    setError(null);
  }, [deleting]);

  const confirm = useCallback(async () => {
    if (!item) return;
    setDeleting(true);
    setError(null);
    try {
      await onDelete(item);
      setOpen(false);
      setItem(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Não foi possível excluir.";
      setError(message);
    } finally {
      setDeleting(false);
    }
  }, [item, onDelete]);

  return {
    item,
    open,
    deleting,
    error,
    requestDelete,
    close,
    confirm,
  };
}

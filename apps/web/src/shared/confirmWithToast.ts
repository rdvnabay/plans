import { toast } from "sonner";

/** Shows a non-blocking confirmation toast and resolves when the user chooses. */
export function confirmWithToast(message: string, confirmLabel = "Sil"): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (confirmed: boolean) => {
      if (settled) return;
      settled = true;
      resolve(confirmed);
    };

    toast(message, {
      duration: 10_000,
      action: { label: confirmLabel, onClick: () => finish(true) },
      cancel: { label: "İptal", onClick: () => finish(false) },
      onDismiss: () => finish(false),
      onAutoClose: () => finish(false),
    });
  });
}

import { useCallback, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import type { DayActivity } from "@personalhub/shared";
import { adjustActivity, deleteActivity, moduleKeysOf, type ActivityChange } from "@/features/activity/activityRecords";
import { pendingRemovals } from "@/features/activity/pendingRemovals";
import { useRefreshAfterSave } from "@/features/modules/shared";

/**
 * Akıştaki kaydı düzeltme ve silme. Silme "Geri al" süresi boyunca bekletilir: kayıt hemen listeden
 * gizlenir, istek `commitRemoval` ile (bildirim kapanınca ya da başka bir bildirimle değişince, yeni bir silme
 * gelince, ekrandan çıkınca) gönderilir; geri alınırsa hiç gönderilmez. `onRemoveError` silinemeyen kayıt için mesaj gösterir.
 */
export function useActivityActions(onRemoveError: (message: string) => void) {
  const refresh = useRefreshAfterSave();
  const pending = useRef<DayActivity | null>(null);

  const adjust = useMutation({
    mutationFn: ({ item, change }: { item: DayActivity; change: ActivityChange }) => adjustActivity(item, change),
    onSettled: (_data, _error, { item }) => refresh(moduleKeysOf(item)),
  });

  const { mutate: remove } = useMutation({
    mutationFn: deleteActivity,
    onError: error => onRemoveError(error instanceof Error && error.message ? error.message : "Kayıt silinemedi."),
    // Silinemeyen kayıt yeniden görünür; silinen kayıt tazelenen listeden zaten düşer.
    onSettled: async (_data, _error, item) => {
      await refresh(moduleKeysOf(item));
      pendingRemovals.show(item);
    },
  });

  const commitRemoval = useCallback(() => {
    const item = pending.current;
    pending.current = null;
    if (item) remove(item);
  }, [remove]);

  // Ekrandan çıkılırsa bekleyen silme gönderilir.
  useEffect(() => commitRemoval, [commitRemoval]);

  /** Önceki bekleyen silmeyi gönderir, kaydı gizleyip silmeyi bekletir; dönen işlev "Geri al"dır. */
  const scheduleRemoval = (item: DayActivity) => {
    commitRemoval();
    pendingRemovals.hide(item);
    pending.current = item;
    return () => {
      if (pending.current === item) pending.current = null;
      pendingRemovals.show(item);
    };
  };

  return { adjust, scheduleRemoval, commitRemoval };
}

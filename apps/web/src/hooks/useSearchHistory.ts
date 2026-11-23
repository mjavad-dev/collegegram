import { useCallback, useEffect, useState } from 'react';
import {
  addHistory,
  clearHistory,
  fetchHistory,
  removeHistoryItem,
  type HistoryEntry,
  type HistoryItem,
} from '../lib/searchHistory';


export function useSearchHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);

  const reload = useCallback(async (signal?: AbortSignal) => {
    try {
      const list = await fetchHistory(signal);
      if (!signal?.aborted) setItems(list);
    } catch {
      // نمیخوایم ارور داشته باشیم
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void reload(controller.signal);
    return () => controller.abort();
  }, [reload]);

  
  const record = useCallback(
    (entry: HistoryEntry) => {
      addHistory(entry).then(
        () => void reload(),
        () => undefined,
      );
    },
    [reload],
  );

  const remove = useCallback(
    (id: number) => {
      setItems((current) => current.filter((item) => item.id !== id));
      removeHistoryItem(id).catch(() => void reload());
    },
    [reload],
  );

  const clear = useCallback(() => {
    setItems([]);
    clearHistory().catch(() => void reload());
  }, [reload]);

  return { items, record, remove, clear };
}

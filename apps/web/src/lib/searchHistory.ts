import { api } from './apiClient';

export type HistoryUser = {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
};

export type HistoryItem =
  | { id: number; kind: 'QUERY'; query: string }
  | { id: number; kind: 'TAG'; name: string }
  | { id: number; kind: 'USER'; user: HistoryUser };

export type HistoryEntry =
  | { kind: 'QUERY'; query: string }
  | { kind: 'TAG'; name: string }
  | { kind: 'USER'; userId: number };

export function fetchHistory(signal?: AbortSignal) {
  return api<{ items: HistoryItem[] }>('/explore/history', { signal }).then((r) => r.items);
}

export function addHistory(entry: HistoryEntry) {
  return api<null>('/explore/history', { method: 'POST', body: entry });
}

export function removeHistoryItem(id: number) {
  return api<null>(`/explore/history/${id}`, { method: 'DELETE' });
}

export function clearHistory() {
  return api<null>('/explore/history', { method: 'DELETE' });
}

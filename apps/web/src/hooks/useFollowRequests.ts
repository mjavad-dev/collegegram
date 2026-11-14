import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/apiClient";
import type { FollowRequest } from "../types/followRequest";

export function useFollowRequests(enabled: boolean) {
  const [items, setItems] = useState<FollowRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyIds, setBusyIds] = useState<number[]>([]);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      const { requests } = await api<{ requests: FollowRequest[] }>(
        "/follow-requests",
      );
      setItems(requests);
    } catch {
      setError("بارگذاری درخواست‌ها با مشکل مواجه شد.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);

  async function respond(userId: number, action: "accept" | "reject") {
    setBusyIds((ids) => [...ids, userId]);
    try {
      if (action === "accept") {
        await api(`/follow-requests/${userId}/accept`, { method: "POST" });
      } else {
        await api(`/follow-requests/${userId}`, { method: "DELETE" });
      }
      setItems((list) => list.filter((item) => item.id !== userId));
    } catch (error) {
      await load(true);
      throw error;
    } finally {
      setBusyIds((ids) => ids.filter((id) => id !== userId));
    }
  }

  return {
    items,
    loading,
    error,
    busyIds,
    accept: (id: number) => respond(id, "accept"),
    reject: (id: number) => respond(id, "reject"),
  };
}

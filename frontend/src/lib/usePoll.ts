"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

// Fetches a path now and every few seconds while the tab is visible.
export function usePoll<T>(path: string, ms = 4000) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    try {
      setData(await api<T>(path));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [path]);
  useEffect(() => {
    reload();
    const timer = setInterval(() => !document.hidden && reload(), ms);
    return () => clearInterval(timer);
  }, [reload, ms]);
  return { data, error, reload };
}

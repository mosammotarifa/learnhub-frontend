"use client";

import { useCallback, useEffect, useState } from "react";

export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  initialData: T,
  fallbackError = "Failed to load data.",
) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    let active = true;

    fetcher()
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : fallbackError);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetcher, fallbackError, reloadTick]);

  return { data, setData, loading, error, reload };
}

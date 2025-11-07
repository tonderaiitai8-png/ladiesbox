import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { TableName } from "./storage";
import { getAll } from "./storage";

type WithCreatedAt = { createdAt?: number };

type CollectionState<T> = {
  data: T[];
  refresh: () => Promise<void>;
  setData: Dispatch<SetStateAction<T[]>>;
};

export function useCollection<T extends WithCreatedAt = WithCreatedAt>(
  table: TableName,
): CollectionState<T> {
  const [data, setData] = useState<T[]>([]);

  const refresh = useCallback(async () => {
    const rows = (await getAll(table)) as T[];
    const sorted = [...rows].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    setData(sorted);
  }, [table]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { data, refresh, setData };
}

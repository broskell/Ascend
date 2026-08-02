import { useEffect, useState } from "react";
import { db } from "@/db";
import { initDatabase } from "@/db/init";

let initialized = false;

export function useDatabase() {
  const [ready, setReady] = useState(initialized);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (initialized) return;
    initDatabase()
      .then(() => {
        initialized = true;
        setReady(true);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e : new Error(String(e))));
  }, []);

  return { ready, error, db };
}

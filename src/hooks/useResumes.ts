import { useCallback, useEffect, useState } from "react";
import { getResumes } from "../services/api";
import type { Resume } from "../types/domain";

export function useResumes() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshResumes = useCallback(async () => {
    try {
      const data = await getResumes();
      setResumes(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshResumes();
  }, [refreshResumes]);

  return { resumes, loading, refreshResumes };
}

import { useCallback, useEffect, useState } from "react";
import { getResumeTree } from "../services/api";
import type { ResumeTreeResponse } from "../types/domain";

export function useCommitTree(resumeId: string | null) {
  const [treeData, setTreeData] = useState<ResumeTreeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchTree = useCallback(async () => {
    if (!resumeId) return;
    setLoading(true);
    try {
      const data = await getResumeTree(resumeId);
      setTreeData(data);
    } catch (error) {
      console.error(error);
      setTreeData(null);
    } finally {
      setLoading(false);
    }
  }, [resumeId]);

  useEffect(() => {
    if (!resumeId) return;
    fetchTree();
  }, [resumeId, fetchTree]);

  return { treeData, loading, fetchTree };
}

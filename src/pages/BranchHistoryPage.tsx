import { useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useCommitTree } from "../hooks/useCommitTree";
import CommitGraph from "../components/history/CommitGraph";
import { Button } from "../components/ui/button";
import ThemeToggle from "../components/layout/ThemeToggle";

export default function BranchHistoryPage() {
  const navigate = useNavigate();
  const { resumeId } = useParams();
  const [searchParams] = useSearchParams();
  const { treeData, loading } = useCommitTree(resumeId || null);

  const returnBranchId = searchParams.get("branchId") || "";
  const returnCommitId = searchParams.get("commitId") || "";

  const backToEditorUrl = useMemo(() => {
    if (!resumeId) return "/dashboard";
    if (returnBranchId && returnCommitId) {
      return `/resumes/${resumeId}/branches/${returnBranchId}/commits/${returnCommitId}`;
    }
    if (returnBranchId) {
      return `/resumes/${resumeId}/branches/${returnBranchId}`;
    }
    return "/dashboard";
  }, [resumeId, returnBranchId, returnCommitId]);

  const handleLoadCommit = (commitId: string, branchId: string) => {
    if (!resumeId) return;
    navigate(`/resumes/${resumeId}/branches/${branchId}/commits/${commitId}`);
  };

  if (loading) {
    return (
      <div className="p-4 text-muted-foreground">Loading history graph...</div>
    );
  }
  if (!treeData)
    return (
      <div className="p-4 text-destructive">Error loading history graph.</div>
    );

  return (
    <div className="flex h-screen flex-col gap-3 p-4 font-mono text-xs">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate(backToEditorUrl)}
        >
          &larr; Back
        </Button>
        <ThemeToggle />
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <CommitGraph
          commits={treeData.list || []}
          onSelectCommit={handleLoadCommit}
        />
      </div>
    </div>
  );
}

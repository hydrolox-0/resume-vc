import { useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useCommitTree } from "../hooks/useCommitTree";
import CommitGraph from "../components/history/CommitGraph";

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

  if (loading) return <div className="p-8">Loading history graph...</div>;
  if (!treeData) return <div className="p-8 text-red-500">Error loading history graph.</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto h-screen flex flex-col">
      <div className="mb-4">
        <button onClick={() => navigate(backToEditorUrl)} className="text-blue-600 hover:underline">
          &larr; Back to Editor
        </button>
      </div>

      <h1 className="text-2xl font-bold mb-4">Commit History Graph</h1>

      <div className="bg-gray-50 border p-6 rounded shadow overflow-auto flex-1 font-mono text-sm">
        <CommitGraph commits={treeData.list || []} onSelectCommit={handleLoadCommit} />

        <h2 className="text-lg font-semibold mb-2 mt-4 text-sans">Clickable Commits (Timeline)</h2>
        <ul className="space-y-2 text-sans">
          {(treeData.list || []).map((commit) => {
            const preview = (commit.content || "").replace(/\s+/g, " ").trim();
            const shortPreview = preview.slice(0, 30) + (preview.length > 30 ? "..." : "");

            return (
              <li
                key={commit.id}
                className="border p-3 bg-white rounded cursor-pointer hover:bg-gray-100 flex justify-between"
                onClick={() => handleLoadCommit(commit.id, commit.branch_id)}
              >
                <div>
                  <span className="font-bold text-gray-700">{commit.id.substring(0, 8)}</span>
                  <p className="text-sm text-gray-600 mt-1">{shortPreview}</p>
                </div>
                <div className="text-gray-500 text-xs text-right">
                  {new Date(commit.created_at).toLocaleString()}
                  <br />
                  Branch ID: {commit.branch_id.substring(0, 8)}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

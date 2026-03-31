import { useEffect, useState } from "react";
import { createBranch, createCommit, getBranchCommits, getCommit, getResumeBranches } from "../services/api";
import { useNavigate, useParams } from "react-router-dom";
import type { Branch } from "../types/domain";

export default function EditorPage() {
  const navigate = useNavigate();
  const { resumeId, branchId, commitId } = useParams();

  const [content, setContent] = useState("");
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    const loadBranches = async () => {
      if (!resumeId) return;
      try {
        const resumeBranches = await getResumeBranches(resumeId);
        setBranches(resumeBranches);
      } catch (error) {
        console.error(error);
      }
    };

    loadBranches();
  }, [resumeId]);

  useEffect(() => {
    if (!resumeId || !branchId) return;

    const loadCommit = async () => {
      if (!commitId) {
        const commits = await getBranchCommits(branchId);
        if (commits.length > 0) {
          navigate(
            `/resumes/${resumeId}/branches/${branchId}/commits/${commits[commits.length - 1].id}`,
            { replace: true },
          );
        } else {
          setContent("");
        }
        return;
      }

      try {
        const commit = await getCommit(commitId);
        setContent(commit.content || "");
      } catch (error) {
        console.error(error);
      }
    };

    loadCommit();
  }, [resumeId, branchId, commitId, navigate]);

  const handleSave = async () => {
    if (!resumeId || !branchId) return;

    try {
      if (commitId) {
        const latest = await getCommit(commitId);
        if ((latest.content || "") === content) {
          alert("No changes to save.");
          return;
        }
      }

      const created = await createCommit({
        resume_id: resumeId,
        branch_id: branchId,
        parent_id: commitId || null,
        content,
      });
      navigate(`/resumes/${resumeId}/branches/${branchId}/commits/${created.id}`);
      alert("Saved successfully (commit created)!");
    } catch (error) {
      console.error(error);
      alert("Failed to save.");
    }
  };

  const handleCreateBranch = async () => {
    const branchName = prompt("Enter new branch name:");
    if (!branchName || !commitId || !resumeId) return;

    try {
      const created = await createBranch({
        resume_id: resumeId,
        name: branchName,
        from_commit_id: commitId,
      });
      navigate(`/resumes/${resumeId}/branches/${created.id}/commits/${commitId}`);
      alert(`Branch ${branchName} created!`);

      const resumeBranches = await getResumeBranches(resumeId);
      setBranches(resumeBranches);
    } catch (error) {
      console.error(error);
    }
  };

  const handleBranchChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (!resumeId) return;

    const selectedBranchId = event.target.value;

    try {
      const commits = await getBranchCommits(selectedBranchId);
      if (commits.length > 0) {
        navigate(
          `/resumes/${resumeId}/branches/${selectedBranchId}/commits/${commits[commits.length - 1].id}`,
        );
      } else {
        navigate(`/resumes/${resumeId}/branches/${selectedBranchId}`);
        setContent("");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-gray-100 p-4 border-b flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/dashboard")} className="text-gray-600 hover:text-black">
            &larr; Back
          </button>

          <div className="flex items-center gap-2">
            <label className="font-semibold text-sm">Branch:</label>
            <select
              value={branchId || ""}
              onChange={handleBranchChange}
              className="border bg-white px-2 py-1 rounded text-sm"
            >
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleCreateBranch}
            className="bg-green-600 border border-green-700 text-white px-3 py-1 text-sm rounded hover:bg-green-700"
          >
            Create Branch
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/resumes/${resumeId}/history?branchId=${branchId || ""}&commitId=${commitId || ""}`)}
            className="text-blue-600 text-sm hover:underline"
          >
            View History Graph
          </button>
          <button
            onClick={handleSave}
            className="bg-blue-600 text-white px-6 py-1 rounded hover:bg-blue-700 shadow font-semibold"
          >
            Save
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-1/2 border-r flex flex-col">
          <textarea
            className="flex-1 w-full p-4 outline-none font-mono text-sm resize-none"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Type your markdown or text resume here..."
          />
        </div>
        <div className="w-1/2 p-4 overflow-y-auto bg-white">
          <div className="prose max-w-none text-sm whitespace-pre-wrap">{content || "No content to render..."}</div>
        </div>
      </div>
    </div>
  );
}

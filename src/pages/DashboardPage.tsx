import { createResume, getBranchCommits, getResumeDetails } from "../services/api";
import { useResumes } from "../hooks/useResumes";
import { useNavigate } from "react-router-dom";
import ResumeCard from "../components/dashboard/ResumeCard";

export default function DashboardPage() {
  const { resumes } = useResumes();
  const navigate = useNavigate();

  const handleCreateResume = async () => {
    const title = prompt("Enter a title for the new resume:");
    if (!title) return;

    try {
      const created = await createResume(title);
      navigate(
        `/resumes/${created.id}/branches/${created.branchId}/commits/${created.commitId}`,
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenResume = async (resumeId: string) => {
    try {
      const details = await getResumeDetails(resumeId);
      const mainBranch = details.branches.find((branch) => branch.name === "main") || details.branches[0];
      if (!mainBranch) return;

      const commits = await getBranchCommits(mainBranch.id);
      if (commits.length > 0) {
        navigate(
          `/resumes/${resumeId}/branches/${mainBranch.id}/commits/${commits[commits.length - 1].id}`,
        );
      } else {
        navigate(`/resumes/${resumeId}/branches/${mainBranch.id}`);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Resumes</h1>
        <button
          onClick={handleCreateResume}
          className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700"
        >
          + New Resume
        </button>
      </div>

      {resumes.length === 0 ? (
        <div className="text-gray-500 border-2 border-dashed border-gray-300 p-12 text-center rounded">
          No resumes yet. Click the + button to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} onOpen={handleOpenResume} />
          ))}
        </div>
      )}
    </div>
  );
}

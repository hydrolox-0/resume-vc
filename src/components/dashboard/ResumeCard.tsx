import type { Resume } from "../../types/domain";

type ResumeCardProps = {
  resume: Resume;
  onOpen: (resumeId: string) => void;
};

export default function ResumeCard({ resume, onOpen }: ResumeCardProps) {
  return (
    <button
      type="button"
      className="border p-4 rounded shadow text-left hover:border-blue-500"
      onClick={() => onOpen(resume.id)}
    >
      <h2 className="font-semibold text-lg">{resume.title}</h2>
      <p className="text-xs text-gray-400 mt-2">
        Created: {new Date(resume.created_at).toLocaleDateString()}
      </p>
    </button>
  );
}

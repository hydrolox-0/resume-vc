import type { Resume } from "../../types/domain";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

type ResumeCardProps = {
  resume: Resume;
  onOpen: (resumeId: string) => void;
};

export default function ResumeCard({ resume, onOpen }: ResumeCardProps) {
  return (
    <button
      type="button"
      className="text-left transition-colors"
      onClick={() => onOpen(resume.id)}
    >
      <Card className="h-full border border-border hover:bg-muted/30">
        <CardHeader>
          <CardTitle>{resume.title}</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">
          Created: {new Date(resume.created_at).toLocaleDateString()}
        </CardContent>
      </Card>
    </button>
  );
}

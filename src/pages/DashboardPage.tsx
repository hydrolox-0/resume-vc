import { useState } from "react";
import {
  createResume,
  getBranchCommits,
  getResumeDetails,
} from "../services/api";
import { useResumes } from "../hooks/useResumes";
import { useNavigate } from "react-router-dom";
import ResumeCard from "../components/dashboard/ResumeCard";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import ThemeToggle from "../components/layout/ThemeToggle";

export default function DashboardPage() {
  const { resumes } = useResumes();
  const navigate = useNavigate();
  const [newTitle, setNewTitle] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const handleCreateResume = async () => {
    const title = newTitle.trim();
    if (!title) return;

    try {
      const created = await createResume(title);
      setCreateOpen(false);
      setNewTitle("");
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
      const mainBranch =
        details.branches.find((branch) => branch.name === "main") ||
        details.branches[0];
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
    <div className="mx-auto w-full max-w-5xl space-y-4 px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-lg font-semibold">My Resumes</h1>
        <div className="flex items-center gap-2">
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button type="button">+ New Resume</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Resume</DialogTitle>
                <DialogDescription>
                  Give your new resume a short title.
                </DialogDescription>
              </DialogHeader>
              <Input
                value={newTitle}
                onChange={(event) => setNewTitle(event.target.value)}
                placeholder="Resume title"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void handleCreateResume();
                  }
                }}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => void handleCreateResume()}
                  disabled={!newTitle.trim()}
                >
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <ThemeToggle />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resume List</CardTitle>
          <CardDescription>Open a resume to continue editing.</CardDescription>
        </CardHeader>
        <CardContent>
          {resumes.length === 0 ? (
            <div className="flex min-h-52 items-center justify-center border border-dashed border-border bg-muted/20 px-4 text-center text-muted-foreground">
              No resumes yet. Create one to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {resumes.map((resume) => (
                <ResumeCard
                  key={resume.id}
                  resume={resume}
                  onOpen={handleOpenResume}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

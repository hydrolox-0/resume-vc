import { useEffect, useRef, useState } from "react";
import {
  createBranch,
  createCommit,
  getBranchCommits,
  getCommit,
} from "../services/api";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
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

export default function EditorPage() {
  const navigate = useNavigate();
  const { resumeId, branchId, commitId } = useParams();

  const [content, setContent] = useState("");
  const [isCreateBranchOpen, setIsCreateBranchOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState("");
  const [leftPaneWidth, setLeftPaneWidth] = useState(50);
  const [isResizing, setIsResizing] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);
  const snapThresholdPx = 16;
  const isCentered = Math.abs(leftPaneWidth - 50) < 0.15;

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (event: MouseEvent) => {
      if (!splitRef.current) return;

      // Stop resizing immediately if left mouse is no longer held down.
      if ((event.buttons & 1) !== 1) {
        setIsResizing(false);
        return;
      }

      const rect = splitRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      if (Math.abs(event.clientX - centerX) <= snapThresholdPx) {
        setLeftPaneWidth(50);
        return;
      }

      const nextWidth = ((event.clientX - rect.left) / rect.width) * 100;
      const clampedWidth = Math.min(80, Math.max(20, nextWidth));
      setLeftPaneWidth(clampedWidth);
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (splitRef.current) {
        const rect = splitRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        if (Math.abs(event.clientX - centerX) <= snapThresholdPx) {
          setLeftPaneWidth(50);
        }
      }
      setIsResizing(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, snapThresholdPx]);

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

    void loadCommit();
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
      navigate(
        `/resumes/${resumeId}/branches/${branchId}/commits/${created.id}`,
      );
      alert("Saved successfully (commit created)!");
    } catch (error) {
      console.error(error);
      alert("Failed to save.");
    }
  };

  const handleCreateBranch = async () => {
    const branchName = newBranchName.trim();
    if (!branchName || !commitId || !resumeId) return;

    try {
      const created = await createBranch({
        resume_id: resumeId,
        name: branchName,
        from_commit_id: commitId,
      });

      setIsCreateBranchOpen(false);
      setNewBranchName("");
      navigate(
        `/resumes/${resumeId}/branches/${created.id}/commits/${commitId}`,
      );
      alert(`Branch ${branchName} created!`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <div className="flex h-14 items-center justify-between border-b border-border px-3">
        <div>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/dashboard")}
          >
            &larr; Back
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Dialog
            open={isCreateBranchOpen}
            onOpenChange={setIsCreateBranchOpen}
          >
            <DialogTrigger asChild>
              <Button type="button" variant="outline" disabled={!commitId}>
                Create Branch
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Branch</DialogTitle>
                <DialogDescription>
                  Create a new branch from the current commit.
                </DialogDescription>
              </DialogHeader>
              <Input
                value={newBranchName}
                onChange={(event) => setNewBranchName(event.target.value)}
                placeholder="Branch name"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void handleCreateBranch();
                  }
                }}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateBranchOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => void handleCreateBranch()}
                  disabled={!newBranchName.trim() || !commitId}
                >
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              navigate(
                `/resumes/${resumeId}/history?branchId=${branchId || ""}&commitId=${commitId || ""}`,
              )
            }
          >
            Branch View
          </Button>

          <Button type="button" onClick={handleSave}>
            Save
          </Button>

          <ThemeToggle />
        </div>
      </div>

      <div ref={splitRef} className="flex min-h-0 flex-1 overflow-hidden">
        <Card
          className="h-full min-h-0 shrink-0 gap-0 border-0 py-0 ring-0"
          style={{ width: `${leftPaneWidth}%` }}
        >
          <CardHeader className="px-0 pt-3 pb-0">
            <CardTitle className="pl-4">Editor</CardTitle>
          </CardHeader>
          <CardContent className="h-full min-h-0 flex-1 px-0 pt-3 pb-0">
            <textarea
              className="h-full w-full border-y border-border bg-background pt-3 pr-2 pb-0 pl-4 font-mono text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring/50"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Type your markdown or text resume here..."
            />
          </CardContent>
        </Card>

        <div
          className={`relative w-2 shrink-0 cursor-col-resize transition-colors hover:bg-border ${
            isResizing && isCentered ? "bg-primary/50" : "bg-border/50"
          }`}
          onMouseDown={(event) => {
            if (event.button !== 0) return;
            setIsResizing(true);
          }}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize editor and preview"
        >
          <div className="mx-auto mt-[45vh] h-12 w-0.5 bg-muted-foreground/70" />
          {isResizing && isCentered ? (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 text-[10px] text-primary">
              50/50
            </div>
          ) : null}
        </div>

        <Card
          className="h-full min-h-0 shrink-0 gap-0 border-0 py-0 ring-0"
          style={{ width: `${100 - leftPaneWidth}%` }}
        >
          <CardHeader className="px-0 pt-3 pb-0">
            <CardTitle className="pl-4">Preview</CardTitle>
          </CardHeader>
          <CardContent className="h-full min-h-0 flex-1 px-0 pt-3 pb-0">
            <div className="flex h-full items-center justify-center border-y border-dashed border-border text-muted-foreground">
              Resume Renderer
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

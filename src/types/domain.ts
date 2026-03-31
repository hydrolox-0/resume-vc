export type Resume = {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
};

export type Branch = {
  id: string;
  resume_id: string;
  name: string;
  start_commit_id?: string | null;
  created_at: string;
};

export type Commit = {
  id: string;
  resume_id: string;
  branch_id: string;
  parent_id: string | null;
  content: string;
  created_at: string;
};

export type ResumeTreeResponse = {
  roots: Array<Commit & { children: Commit[] }>;
  textTree?: string;
  list: Commit[];
};

export type ResumeDetailsResponse = {
  resume: Resume;
  branches: Branch[];
};

export type CreateResumeResponse = {
  id: string;
  branchId: string;
  commitId: string;
};

export type CreateBranchResponse = {
  id: string;
};

export type CreateCommitResponse = {
  id: string;
};

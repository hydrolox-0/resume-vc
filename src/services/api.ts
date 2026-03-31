import axios from "axios";
import type {
  Branch,
  Commit,
  CreateBranchResponse,
  CreateCommitResponse,
  CreateResumeResponse,
  Resume,
  ResumeDetailsResponse,
  ResumeTreeResponse,
} from "../types/domain";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

export async function getResumes(): Promise<Resume[]> {
  const res = await api.get<Resume[]>("/resumes");
  return res.data;
}

export async function createResume(
  title: string,
): Promise<CreateResumeResponse> {
  const res = await api.post<CreateResumeResponse>("/resumes", { title });
  return res.data;
}

export async function getResumeDetails(
  resumeId: string,
): Promise<ResumeDetailsResponse> {
  const res = await api.get<ResumeDetailsResponse>(`/resumes/${resumeId}`);
  return res.data;
}

export async function getBranchCommits(branchId: string): Promise<Commit[]> {
  const res = await api.get<Commit[]>(`/branches/${branchId}/commits`);
  return res.data;
}

export async function getCommit(commitId: string): Promise<Commit> {
  const res = await api.get<Commit>(`/commits/${commitId}`);
  return res.data;
}

export async function createBranch(input: {
  resume_id: string;
  name: string;
  from_commit_id: string;
}): Promise<CreateBranchResponse> {
  const res = await api.post<CreateBranchResponse>("/branches", input);
  return res.data;
}

export async function createCommit(input: {
  resume_id: string;
  branch_id: string;
  parent_id: string | null;
  content: string;
}): Promise<CreateCommitResponse> {
  const res = await api.post<CreateCommitResponse>("/commits", input);
  return res.data;
}

export async function getResumeTree(
  resumeId: string,
): Promise<ResumeTreeResponse> {
  const res = await api.get<ResumeTreeResponse>(`/resumes/${resumeId}/tree`);
  return res.data;
}

export async function getResumeBranches(resumeId: string): Promise<Branch[]> {
  const data = await getResumeDetails(resumeId);
  return data.branches;
}

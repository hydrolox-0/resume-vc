import type { Request, Response } from "express";
import {
  createResume,
  getResumeWithBranches,
  listResumes,
} from "../services/resumeService.js";
import { getResumeTree } from "../services/treeService.js";
import { ApiError } from "../utils/ApiError.js";

export async function createResumeHandler(req: Request, res: Response) {
  try {
    const result = await createResume(req.body?.title);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to create resume" });
  }
}

export async function listResumesHandler(_req: Request, res: Response) {
  try {
    const result = await listResumes();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch resumes" });
  }
}

export async function getResumeHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  try {
    const result = await getResumeWithBranches(req.params.id);
    res.json(result);
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    return res.status(500).json({ error: "Failed to fetch resume" });
  }
}

export async function getResumeTreeHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  try {
    const result = await getResumeTree(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tree" });
  }
}

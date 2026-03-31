import type { Request, Response } from "express";
import { createBranch, getBranchCommits } from "../services/branchService.js";
import { ApiError } from "../utils/ApiError.js";

export async function createBranchHandler(req: Request, res: Response) {
  try {
    const result = await createBranch(req.body || {});
    res.json(result);
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    return res.status(500).json({ error: "Failed to create branch" });
  }
}

export async function listBranchCommitsHandler(
  req: Request<{ branch_id: string }>,
  res: Response,
) {
  try {
    const result = await getBranchCommits(req.params.branch_id);
    res.json(result);
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    return res.status(500).json({ error: "Failed to fetch commits" });
  }
}

import type { Request, Response } from "express";
import { createCommit, getCommitById } from "../services/commitService.js";
import { ApiError } from "../utils/ApiError.js";

export async function createCommitHandler(req: Request, res: Response) {
  try {
    const result = await createCommit(req.body || {});
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to create commit" });
  }
}

export async function getCommitHandler(
  req: Request<{ commit_id: string }>,
  res: Response,
) {
  try {
    const result = await getCommitById(req.params.commit_id);
    res.json(result);
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    return res.status(500).json({ error: "Failed to fetch commit" });
  }
}

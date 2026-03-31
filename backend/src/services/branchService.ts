import { v4 as uuidv4 } from "uuid";
import pool from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";

export async function createBranch(input: {
  resume_id?: string;
  name?: string;
  from_commit_id?: string;
}) {
  const { resume_id, name, from_commit_id } = input;

  if (!resume_id || !name || !from_commit_id) {
    throw new ApiError(400, "resume_id, name and from_commit_id are required");
  }

  const commitRes = await pool.query(
    "SELECT id FROM commits WHERE id = $1 AND resume_id = $2",
    [from_commit_id, resume_id],
  );
  if (commitRes.rows.length === 0) {
    throw new ApiError(400, "Invalid source commit for branch");
  }

  const branchId = uuidv4();
  await pool.query(
    "INSERT INTO branches (id, resume_id, name, start_commit_id) VALUES ($1, $2, $3, $4)",
    [branchId, resume_id, name, from_commit_id],
  );

  return { id: branchId };
}

export async function getBranchCommits(branchId: string) {
  const branchRes = await pool.query(
    "SELECT id, start_commit_id FROM branches WHERE id = $1",
    [branchId],
  );
  if (branchRes.rows.length === 0) {
    throw new ApiError(404, "Branch not found");
  }

  const latestCommitRes = await pool.query(
    "SELECT id FROM commits WHERE branch_id = $1 ORDER BY created_at DESC LIMIT 1",
    [branchId],
  );

  const headCommitId =
    latestCommitRes.rows[0]?.id ?? branchRes.rows[0].start_commit_id;
  if (!headCommitId) {
    return [];
  }

  const result = await pool.query(
    `WITH RECURSIVE chain AS (
      SELECT c.* FROM commits c WHERE c.id = $1
      UNION ALL
      SELECT p.*
      FROM commits p
      INNER JOIN chain ch ON ch.parent_id = p.id
    )
    SELECT * FROM chain ORDER BY created_at ASC`,
    [headCommitId],
  );

  return result.rows;
}

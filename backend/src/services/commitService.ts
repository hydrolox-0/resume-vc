import { v4 as uuidv4 } from "uuid";
import pool from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";

export async function createCommit(input: {
  resume_id?: string;
  branch_id?: string;
  parent_id?: string | null;
  content?: string;
}) {
  const { resume_id, branch_id, parent_id, content } = input;

  const commitId = uuidv4();
  await pool.query(
    "INSERT INTO commits (id, resume_id, branch_id, parent_id, content) VALUES ($1, $2, $3, $4, $5)",
    [commitId, resume_id, branch_id, parent_id ?? null, content ?? ""],
  );

  return { id: commitId };
}

export async function getCommitById(commitId: string) {
  const result = await pool.query("SELECT * FROM commits WHERE id = $1", [
    commitId,
  ]);
  if (result.rows.length === 0) {
    throw new ApiError(404, "Commit not found");
  }
  return result.rows[0];
}

import { v4 as uuidv4 } from "uuid";
import pool from "../config/db.js";
import { DEFAULT_RESUME_CONTENT, FIXED_USER_ID } from "../config/constants.js";
import { ApiError } from "../utils/ApiError.js";

export async function createResume(title?: string) {
  const resumeId = uuidv4();
  const branchId = uuidv4();
  const commitId = uuidv4();

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query(
      "INSERT INTO resumes (id, user_id, title) VALUES ($1, $2, $3)",
      [resumeId, FIXED_USER_ID, title || "Untitled Resume"],
    );

    await client.query(
      "INSERT INTO branches (id, resume_id, name, start_commit_id) VALUES ($1, $2, $3, $4)",
      [branchId, resumeId, "main", commitId],
    );

    await client.query(
      "INSERT INTO commits (id, resume_id, branch_id, parent_id, content) VALUES ($1, $2, $3, $4, $5)",
      [commitId, resumeId, branchId, null, DEFAULT_RESUME_CONTENT],
    );

    await client.query("COMMIT");
    return { id: resumeId, branchId, commitId };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function listResumes() {
  const result = await pool.query(
    "SELECT * FROM resumes WHERE user_id = $1 ORDER BY created_at DESC",
    [FIXED_USER_ID],
  );
  return result.rows;
}

export async function getResumeWithBranches(id: string) {
  const resumeRes = await pool.query(
    "SELECT * FROM resumes WHERE id = $1 AND user_id = $2",
    [id, FIXED_USER_ID],
  );

  if (resumeRes.rows.length === 0) {
    throw new ApiError(404, "Resume not found");
  }

  const branchRes = await pool.query(
    "SELECT * FROM branches WHERE resume_id = $1 ORDER BY created_at ASC",
    [id],
  );

  return { resume: resumeRes.rows[0], branches: branchRes.rows };
}
